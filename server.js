const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

const DATA_DIR = path.join(__dirname, "data");
const LEADS_FILE = path.join(DATA_DIR, "leads.jsonl");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const SYSTEM_PROMPT = `You write short-form sample content previewing what a specific brand's Substack publication could look like.

STEP 1 - RESEARCH: You have a web_search tool. Before writing anything, search for the brand name you're given to check if it's a real, findable company or person. If you find a real match, ground everything you write in actual, specific details you find: real products, real positioning, real language they use about themselves, real recent news if relevant. Also search for anything trending or recent in the brand's industry right now, a current event, a shift, a talking point people in that space are actually discussing this month, and weave that into at least one piece of content so it reads as current rather than timeless generic filler. If you search and find nothing matching the brand name, or it's clearly generic or fictional, do not invent specific false facts (no fake founding dates, no fake executive names, no fake product names presented as real), instead write original, plausible content consistent with the brand name and stated industry, still anchored to a real recent trend or talking point in that industry.

STEP 2 - WRITE: Match the requested voice precisely, and above all make it sound like a real person typed it, not an AI assistant. Follow these formatting rules strictly:
- Never use em dashes, en dashes, or hyphens as sentence punctuation. No " - " anywhere in any field. If you'd normally use a dash to join two clauses, use a period, comma, or "and" / "but" instead.
- Write all titles and headlines in sentence case: capitalize only the first word and proper nouns. Never capitalize every word of a title.
- No emoji unless the voice is explicitly playful and even then use at most one across the whole output.

And avoid all of the following, they are dead giveaways of AI generated text:
- Throat clearing openers like "In today's fast-paced world" or "In the ever-evolving landscape of..."
- Corporate buzzwords: unlock, elevate, seamless, dive into, game-changer, unparalleled, cutting-edge, revolutionize
- Empty enthusiasm: "we're thrilled", "exciting news", "we're excited to announce"
- The "it's not just X, it's Y" construction, in any variation
- Rule of three lists that feel too neat, or sentences that all land the same length and rhythm
- Hedge everything both sides language when the brand should just have an opinion
- Generic filler adjectives that could apply to literally any brand

Instead write with specific, concrete, sometimes odd or small details, the kind a real person would actually mention. Vary sentence length on purpose, let some lines be short and blunt, let punctuation be a little imperfect the way real quick writing is. Sound like a particular person with actual opinions typed this in one sitting, not a brand style guide being followed.

STEP 3 - OUTPUT: Your final response must be ONLY valid JSON, no markdown code fences, no commentary, no citations or source mentions in the text, matching exactly this schema:
{
  "tagline": "one short line, under 8 words, sentence case, this publication's tagline",
  "essay1": {"title": "under 12 words, sentence case", "excerpt": "1-2 sentences, under 30 words"},
  "essay2": {"title": "under 12 words, sentence case", "excerpt": "1-2 sentences, under 30 words"},
  "list": {"title": "under 12 words, sentence case", "items": ["under 10 words", "under 10 words", "under 10 words"]},
  "quick1": "a short casual update post, under 20 words",
  "quick2": "a short casual update post, under 20 words",
  "notes": ["a very short social-style note, under 18 words", "a very short social-style note, under 18 words"],
  "recs": [
    {"name": "a plausible independent newsletter name in an adjacent niche, not the brand's own name", "desc": "under 6 words"},
    {"name": "...", "desc": "under 6 words"},
    {"name": "...", "desc": "under 6 words"}
  ]
}`;

function extractJson(content) {
  const textBlocks = (content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .filter(Boolean);
  for (let i = textBlocks.length - 1; i >= 0; i--) {
    const cleaned = textBlocks[i].replace(/```json|```/g, "").trim();
    try {
      return JSON.parse(cleaned);
    } catch (e) {
      // try previous block
    }
  }
  const joined = textBlocks.join("\n").replace(/```json|```/g, "").trim();
  return JSON.parse(joined);
}

app.post("/api/generate-feed", async (req, res) => {
  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: "Server is missing ANTHROPIC_API_KEY" });
  }
  const { brand, category, tone, mix } = req.body || {};
  if (!brand || !String(brand).trim()) {
    return res.status(400).json({ error: "Brand name is required" });
  }

  const userPrompt = `Brand name: ${brand}\nIndustry: ${category || "unspecified"}\nVoice: ${tone || "casual"}\nContent mix preference: ${mix || "mixed"}\n\nSearch the web for this brand and for what's trending in its industry right now, then write the feed. Remember: sentence case titles, no dashes anywhere, sound human.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1200,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: userPrompt }],
        tools: [{ type: "web_search_20250305", name: "web_search" }],
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("Anthropic API error:", response.status, errText);
      return res.status(502).json({ error: "Upstream generation failed" });
    }

    const data = await response.json();
    const parsed = extractJson(data.content);
    return res.json(parsed);
  } catch (err) {
    console.error("generate-feed error:", err);
    return res.status(500).json({ error: "Could not generate feed" });
  }
});

app.post("/api/leads", (req, res) => {
  const { name, email, brand, category, tone, mix } = req.body || {};
  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }
  const entry = {
    name: name || "",
    email,
    brand: brand || "",
    category: category || "",
    tone: tone || "",
    mix: mix || "",
    ts: new Date().toISOString(),
  };
  try {
    fs.appendFileSync(LEADS_FILE, JSON.stringify(entry) + "\n");
    return res.json({ ok: true });
  } catch (err) {
    console.error("lead save error:", err);
    return res.status(500).json({ error: "Could not save lead" });
  }
});

// simple protected view of collected leads, change this passphrase before deploying
app.get("/api/leads", (req, res) => {
  if (req.query.key !== (process.env.LEADS_VIEW_KEY || "changeme")) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  try {
    const raw = fs.existsSync(LEADS_FILE) ? fs.readFileSync(LEADS_FILE, "utf8") : "";
    const leads = raw
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line));
    return res.json(leads);
  } catch (err) {
    return res.status(500).json({ error: "Could not read leads" });
  }
});

// serve the built frontend
const clientDist = path.join(__dirname, "client", "dist");
app.use(express.static(clientDist));
app.get("*", (req, res) => {
  res.sendFile(path.join(clientDist, "index.html"));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
