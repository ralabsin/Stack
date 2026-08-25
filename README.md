# RAlabs Substack feed tool

A live brand-preview tool for RAlabs' Substack service. Visitors type a brand
name, pick an industry and voice, and the app researches the brand on the web
and generates a sample Substack feed for them, written by Claude.

This is a small full-stack app: a React frontend (built with Vite) and a
tiny Express backend that holds your Anthropic API key and proxies both the
generation call and lead storage, so the key is never exposed in the browser.

## 1. Run it locally first

```bash
# from the project root
cp .env.example .env
# paste your real ANTHROPIC_API_KEY into .env

npm install          # installs the server deps and builds the client (postinstall)
npm start            # runs the server on http://localhost:3000
```

Open http://localhost:3000 and test the generate flow and the lead form
before pushing anything. If you want hot-reload on the frontend while you
tweak it, run the client dev server separately in a second terminal:

```bash
cd client
npm install
npm run dev           # runs on http://localhost:5173 and proxies /api to :3000
```

## 2. Push to GitHub

If this is going into its own new repo:

```bash
cd substack-app
git init
git add .
git commit -m "Initial commit: RAlabs Substack feed tool"
gh repo create ralabs-substack-tool --private --source=. --remote=origin
git push -u origin main
```

No GitHub CLI installed, do it through the website instead: create a new
empty repo on github.com, then:

```bash
git remote add origin https://github.com/<your-username>/ralabs-substack-tool.git
git branch -M main
git push -u origin main
```

If you'd rather keep this inside your existing monorepo alongside the Reddit
tooling, copy this whole folder in as a subfolder (e.g. `substack-tool/`) and
commit it there instead. Just remember Railway needs to know which folder to
build from in that case (set the Root Directory in the Railway service
settings to `substack-tool/`).

## 3. Deploy on Railway

1. Go to railway.app, New Project, Deploy from GitHub repo, pick the repo
   you just pushed.
2. Railway auto-detects Node from `package.json` and runs `npm install`
   (which triggers the `postinstall` build) then `npm start`. No extra config
   needed for a standalone repo.
3. Open the service, go to Variables, and add:
   - `ANTHROPIC_API_KEY` = your real key
   - `LEADS_VIEW_KEY` = a passphrase only you know
4. Deploy. Once it's live, check the Railway-provided `*.up.railway.app` URL
   works before moving to the custom domain.

## 4. Point a subdomain at it

Same pattern as `portal.ralabs.in`:

1. In the Railway service, go to Settings > Networking > Custom Domain, and
   add something like `feed.ralabs.in` or `preview.ralabs.in`.
2. Railway will give you a CNAME target (looks like
   `xxxxx.up.railway.app`).
3. Go to wherever you manage DNS for ralabs.in (your registrar, or Wix
   Domains if you bought/manage the domain through Wix) and add a CNAME
   record:
   - Type: CNAME
   - Host/Name: `feed` (or whatever subdomain you chose)
   - Value/Target: the Railway target from step 2
4. Wait for DNS to propagate (usually minutes, sometimes up to an hour) and
   Railway will auto-issue an SSL certificate once it verifies the CNAME.

Your main site stays on Wix untouched. You'd link out to
`feed.ralabs.in` from wherever makes sense, your Substack pitch page, the IG
bio link, etc, same as you're already doing with `community.ralabs.in` and
`portal.ralabs.in`.

## 5. Viewing collected leads

Leads are appended to a local file on the server
(`data/leads.jsonl`). This is fine for testing but Railway's filesystem is
not guaranteed to persist across redeploys. To check what's been collected
right now:

```
https://feed.ralabs.in/api/leads?key=YOUR_LEADS_VIEW_KEY
```

Before you're relying on this for real client leads, do one of:
- Attach a Railway volume so `data/` persists across deploys, or
- Swap the file write in `server.js` for a real destination: a Postgres
  database (Railway has a one-click Postgres plugin), Airtable, or even
  just an email notification via Resend/SendGrid so each lead lands in
  your inbox immediately.

The file-based version is a fine starting point to test the tool live, just
don't treat it as your permanent lead database.

## Project structure

```
substack-app/
  server.js              Express server: API routes + serves the built frontend
  package.json            root deps + build/start scripts
  .env.example
  client/                 the React app (Vite)
    src/App.jsx            the tool itself
    src/main.jsx
    tailwind.config.js
```
