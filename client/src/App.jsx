import { useState, useMemo } from "react";

const INK = "#1A1A1A";
const EMBER = "#FF6719";
const CREAM = "#FBF8F3";
const STONE = "#6B6457";
const RULE = "#E9E4D8";
const PAPER = "#FFFFFF";

const CATEGORIES = [
  { key: "ecom", label: "E-commerce / DTC" },
  { key: "saas", label: "SaaS / tech" },
  { key: "media", label: "Media & education" },
  { key: "wellness", label: "Wellness & health" },
  { key: "finance", label: "Finance" },
  { key: "fashion", label: "Fashion & apparel" },
  { key: "food", label: "Food & beverage" },
  { key: "beauty", label: "Beauty & personal care" },
  { key: "travel", label: "Travel & hospitality" },
  { key: "fitness", label: "Fitness & sports" },
  { key: "realestate", label: "Real estate" },
  { key: "gaming", label: "Gaming & entertainment" },
  { key: "agency", label: "B2B services / agency" },
  { key: "nonprofit", label: "Nonprofit & social impact" },
  { key: "parenting", label: "Parenting & family" },
  { key: "home", label: "Home & interior design" },
  { key: "automotive", label: "Automotive" },
  { key: "pets", label: "Pets" },
  { key: "other", label: "Something else" },
];

const ACCENTS = [
  { name: "Substack orange", value: "#FF6719" },
  { name: "Ink black", value: "#1A1A1A" },
  { name: "Forest", value: "#1F5C4C" },
  { name: "Berry", value: "#8B2E5C" },
  { name: "Ocean", value: "#1B4F72" },
];

const TONES = [
  { key: "casual", label: "Casual" },
  { key: "authoritative", label: "Authoritative" },
  { key: "bold", label: "Bold" },
  { key: "witty", label: "Witty" },
  { key: "warm", label: "Warm" },
  { key: "minimal", label: "Minimalist" },
  { key: "custom", label: "Custom" },
];

const MIXES = [
  { key: "essays", label: "Mostly essays" },
  { key: "mixed", label: "Essays + updates" },
  { key: "quick", label: "Mostly quick takes" },
];

function initials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

function toneEyebrow(tone, type) {
  if (tone === "authoritative") return type === "essay" ? "Analysis" : "Update";
  if (tone === "bold") return type === "essay" ? "Unpopular opinion" : "Straight talk";
  if (tone === "witty") return type === "essay" ? "Hot take" : null;
  return null;
}

function buildFeed(data, mix) {
  if (!data) return [];
  const essay1 = { type: "essay", ...data.essay1 };
  const essay2 = { type: "essay", ...data.essay2 };
  const list = { type: "list", ...data.list };
  const q1 = { type: "quick", text: data.quick1 };
  const q2 = { type: "quick", text: data.quick2 };

  if (mix === "essays") return [essay1, essay2, list];
  if (mix === "quick") return [q1, q2, list];
  return [essay1, q1, list];
}

function IconHeart({ color }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z" />
    </svg>
  );
}
function IconComment({ color }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
    </svg>
  );
}
function IconRestack({ color }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
      <path d="M17 2l4 4-4 4" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <path d="M7 22l-4-4 4-4" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

function PostStats({ seedKey }) {
  const n = useMemo(() => {
    let s = 0;
    for (let i = 0; i < seedKey.length; i++) s += seedKey.charCodeAt(i);
    return s;
  }, [seedKey]);
  return (
    <div className="flex items-center gap-5 mt-3">
      <span className="flex items-center gap-1.5" style={{ color: "#9A9384" }}>
        <IconHeart color="#9A9384" />
        <span style={{ fontSize: 13, fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif" }}>{40 + (n % 90)}</span>
      </span>
      <span className="flex items-center gap-1.5" style={{ color: "#9A9384" }}>
        <IconComment color="#9A9384" />
        <span style={{ fontSize: 13, fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif" }}>{3 + (n % 20)}</span>
      </span>
      <span className="flex items-center gap-1.5" style={{ color: "#9A9384" }}>
        <IconRestack color="#9A9384" />
        <span style={{ fontSize: 13, fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif" }}>{1 + (n % 12)}</span>
      </span>
    </div>
  );
}

function FeedCard({ item, tone, accent, idx }) {
  const eyebrow = toneEyebrow(tone, item.type === "list" ? "essay" : item.type);
  return (
    <div style={{ paddingBottom: 22, borderBottom: `1px solid ${RULE}`, marginBottom: 22 }}>
      {eyebrow && (
        <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 11, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", color: accent, marginBottom: 6 }}>
          {eyebrow}
        </div>
      )}
      {item.type === "essay" && (
        <>
          <h3 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 21, fontWeight: 700, color: INK, marginBottom: 8, lineHeight: 1.3 }}>
            {item.title}
          </h3>
          <p style={{ fontFamily: "Georgia, serif", fontSize: 15, color: "#4A4A4A", lineHeight: 1.6 }}>{item.excerpt}</p>
        </>
      )}
      {item.type === "list" && (
        <>
          <h3 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 21, fontWeight: 700, color: INK, marginBottom: 10, lineHeight: 1.3 }}>
            {item.title}
          </h3>
          <ol style={{ paddingLeft: 20, margin: 0 }}>
            {item.items.map((line, i) => (
              <li key={i} style={{ fontFamily: "Georgia, serif", fontSize: 15, color: "#4A4A4A", lineHeight: 1.7 }}>{line}</li>
            ))}
          </ol>
        </>
      )}
      {item.type === "quick" && (
        <p style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 16, fontWeight: 500, color: INK, lineHeight: 1.5 }}>
          {item.text}
        </p>
      )}
      <PostStats seedKey={`${idx}-${item.title || item.text || ""}`} />
    </div>
  );
}

function PillGroup({ options, value, onChange }) {
  return (
    <div className="flex gap-2 flex-wrap mb-6">
      {options.map((o) => (
        <button
          key={o.key}
          onClick={() => onChange(o.key)}
          style={{
            padding: "8px 16px",
            borderRadius: 20,
            border: value === o.key ? `1.5px solid ${INK}` : `1px solid ${RULE}`,
            background: value === o.key ? INK : PAPER,
            color: value === o.key ? "#fff" : INK,
            fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function SubstackPreviewBuilder() {
  const [brand, setBrand] = useState("");
  const [category, setCategory] = useState("ecom");
  const [accent, setAccent] = useState(ACCENTS[0].value);
  const [tone, setTone] = useState("casual");
  const [customTone, setCustomTone] = useState("");
  const [mix, setMix] = useState("mixed");
  const [aiData, setAiData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [genError, setGenError] = useState("");
  const [lead, setLead] = useState({ name: "", email: "" });
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const displayName = brand.trim() || "Your Brand";
  const feed = useMemo(() => buildFeed(aiData, mix), [aiData, mix]);
  const categoryLabel = CATEGORIES.find((c) => c.key === category)?.label || "";

  const subCount = useMemo(() => {
    let seed = 0;
    for (let i = 0; i < displayName.length; i++) seed += displayName.charCodeAt(i);
    return 800 + (seed % 40) * 37;
  }, [displayName]);

  async function generateFeed() {
    setGenError("");
    if (!brand.trim()) {
      setGenError("Enter a brand name first");
      return;
    }
    setLoading(true);
    setAiData(null);
    try {
      const toneDescription = tone === "custom" ? (customTone.trim() || "casual") : tone;
      const response = await fetch("/api/generate-feed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: brand.trim(),
          category: categoryLabel,
          tone: toneDescription,
          mix,
        }),
      });
      const parsed = await response.json();
      if (!response.ok || parsed.error) {
        throw new Error(parsed.error || "Generation failed");
      }
      setAiData(parsed);
    } catch (err) {
      console.error(err);
      setGenError("Couldn't generate that feed just now. Try again.");
    }
    setLoading(false);
  }

  async function handleSubmitLead(e) {
    e.preventDefault();
    if (!lead.email) return;
    setSubmitting(true);
    try {
      await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...lead,
          brand: displayName,
          category: categoryLabel,
          tone: tone === "custom" ? customTone : tone,
          mix,
        }),
      });
    } catch (err) {
      console.error(err);
    }
    setSubmitting(false);
    setSubmitted(true);
  }

  return (
    <div className="w-full min-h-screen py-10 px-4" style={{ background: CREAM }}>
      <div className="w-full mx-auto" style={{ maxWidth: 1000 }}>
        <div className="text-center mb-8">
          <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 13, fontWeight: 700, letterSpacing: 4, color: STONE, marginBottom: 10 }}>
            RALABS
          </div>
          <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 34, fontWeight: 700, color: INK }}>
            See your brand on Substack
          </h1>
        </div>

        <div className="grid gap-6" style={{ gridTemplateColumns: "minmax(0,320px) minmax(0,1fr)" }}>
          <div className="px-6 py-7" style={{ background: PAPER, borderRadius: 20, border: `1px solid ${RULE}`, height: "fit-content" }}>
            <label style={{ display: "block", fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 8 }}>
              Brand name
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="e.g. Northline Coffee"
              className="w-full px-4 py-3 mb-1"
              style={{ border: `1px solid ${RULE}`, borderRadius: 10, fontSize: 15, fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif" }}
            />
            {genError && (
              <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 12, color: "#B3261E", marginBottom: 8 }}>
                {genError}
              </div>
            )}
            <div style={{ marginBottom: 18 }} />

            <label style={{ display: "block", fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 8 }}>
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 mb-6"
              style={{ border: `1px solid ${RULE}`, borderRadius: 10, fontSize: 15, fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", background: PAPER }}
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>{c.label}</option>
              ))}
            </select>

            <label style={{ display: "block", fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 8 }}>
              Voice
            </label>
            <PillGroup options={TONES} value={tone} onChange={setTone} />
            {tone === "custom" && (
              <input
                type="text"
                value={customTone}
                onChange={(e) => setCustomTone(e.target.value)}
                placeholder="Describe the voice, e.g. 'dry humor, skeptical'"
                className="w-full px-4 py-3 mb-6"
                style={{ border: `1px solid ${RULE}`, borderRadius: 10, fontSize: 14, fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", marginTop: -12 }}
              />
            )}

            <label style={{ display: "block", fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 8 }}>
              Content mix
            </label>
            <PillGroup options={MIXES} value={mix} onChange={setMix} />

            <label style={{ display: "block", fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 10 }}>
              Accent color
            </label>
            <div className="flex gap-2 mb-6">
              {ACCENTS.map((a) => (
                <button
                  key={a.value}
                  onClick={() => setAccent(a.value)}
                  aria-label={a.name}
                  style={{
                    width: 32, height: 32, borderRadius: "50%", background: a.value,
                    border: accent === a.value ? `3px solid ${INK}` : `1px solid ${RULE}`, cursor: "pointer",
                  }}
                />
              ))}
            </div>

            <button
              onClick={generateFeed}
              disabled={loading}
              className="w-full py-3.5"
              style={{
                background: EMBER, color: "#fff", borderRadius: 26,
                fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 15, fontWeight: 700,
                border: "none", cursor: "pointer",
              }}
            >
              {loading ? "Researching & writing..." : aiData ? "Regenerate feed" : "Generate my feed \u2192"}
            </button>

            {aiData && (
              <div style={{ borderTop: `1px solid ${RULE}`, marginTop: 22, paddingTop: 22 }}>
                {!submitted ? (
                  <>
                    <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 14, fontWeight: 700, color: INK, marginBottom: 4 }}>
                      Want us to actually build this?
                    </div>
                    <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 13, color: STONE, marginBottom: 14 }}>
                      Leave your email and we'll reach out with next steps.
                    </div>
                    <form onSubmit={handleSubmitLead} className="flex flex-col gap-2.5">
                      <input
                        type="text"
                        placeholder="Your name"
                        value={lead.name}
                        onChange={(e) => setLead({ ...lead, name: e.target.value })}
                        className="w-full px-3.5 py-2.5"
                        style={{ border: `1px solid ${RULE}`, borderRadius: 8, fontSize: 14 }}
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email address"
                        value={lead.email}
                        onChange={(e) => setLead({ ...lead, email: e.target.value })}
                        className="w-full px-3.5 py-2.5"
                        style={{ border: `1px solid ${RULE}`, borderRadius: 8, fontSize: 14 }}
                      />
                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full py-3 mt-1"
                        style={{ background: INK, color: "#fff", borderRadius: 24, fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 14, fontWeight: 700, border: "none", cursor: "pointer" }}
                      >
                        {submitting ? "Sending..." : "Get in touch"}
                      </button>
                    </form>
                  </>
                ) : (
                  <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 14, color: INK, textAlign: "center", padding: "8px 0" }}>
                    <div style={{ fontWeight: 700, marginBottom: 4 }}>You're on the list</div>
                    <div style={{ color: STONE, fontSize: 13 }}>We'll follow up at {lead.email}.</div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div style={{ background: PAPER, borderRadius: 20, border: `1px solid ${RULE}`, overflow: "hidden" }}>
            <div style={{ height: 84, background: accent }} />
            <div style={{ padding: "0 32px 28px" }}>
              <div
                style={{
                  width: 76, height: 76, borderRadius: "50%", background: PAPER, border: `4px solid ${PAPER}`,
                  marginTop: -38, marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                }}
              >
                <div style={{ width: 68, height: 68, borderRadius: "50%", background: accent, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: "Georgia, serif", fontWeight: 700, fontSize: 24 }}>
                  {initials(displayName)}
                </div>
              </div>

              <div className="flex items-start justify-between mb-1">
                <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 28, fontWeight: 700, color: INK }}>
                  {displayName}
                </h2>
                <button
                  style={{
                    background: accent, color: "#fff", fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif",
                    fontSize: 13, fontWeight: 700, padding: "8px 18px", borderRadius: 20, border: "none",
                    marginTop: 6, whiteSpace: "nowrap",
                  }}
                >
                  Subscribe
                </button>
              </div>
              <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 15, color: STONE, marginBottom: 6, minHeight: 20 }}>
                {aiData ? aiData.tagline : "Fill in the brand details and generate a feed"}
              </div>
              <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 13, color: "#9A9384", marginBottom: 22 }}>
                {subCount.toLocaleString()} subscribers &nbsp;&middot;&nbsp; illustrative
              </div>

              <div className="flex gap-6 mb-6" style={{ borderBottom: `1px solid ${RULE}` }}>
                {["Home", "Notes", "About"].map((tab, i) => (
                  <div
                    key={tab}
                    style={{
                      fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 14, fontWeight: 700,
                      color: i === 0 ? INK : "#B0AA9C", paddingBottom: 10,
                      borderBottom: i === 0 ? `2px solid ${accent}` : "2px solid transparent",
                    }}
                  >
                    {tab}
                  </div>
                ))}
              </div>

              {loading && (
                <div style={{ padding: "40px 0", textAlign: "center" }}>
                  <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 14, color: STONE }}>
                    Looking up {displayName} and writing the feed...
                  </div>
                </div>
              )}

              {!loading && !aiData && (
                <div style={{ padding: "50px 0", textAlign: "center" }}>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 16, color: "#9A9384", fontStyle: "italic" }}>
                    Enter a brand name on the left and generate a feed to see it here.
                  </div>
                </div>
              )}

              {!loading && aiData && (
                <>
                  {feed.map((item, i) => (
                    <FeedCard key={i} item={item} tone={tone} accent={accent} idx={i} />
                  ))}

                  <div style={{ marginBottom: 24 }}>
                    <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 10 }}>
                      Notes
                    </div>
                    {aiData.notes.map((n, i) => (
                      <div style={{ display: "flex", gap: 12, marginBottom: 12 }} key={i}>
                        <div style={{ width: 34, height: 34, borderRadius: "50%", background: accent, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: "Georgia, serif", fontSize: 13, fontWeight: 700 }}>
                          {initials(displayName)}
                        </div>
                        <div style={{ background: "#F7F4EC", borderRadius: 14, padding: "10px 14px", fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 14, color: "#333", lineHeight: 1.5 }}>
                          {n}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div>
                    <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 13, fontWeight: 700, color: INK, marginBottom: 4 }}>
                      Recommended alongside {displayName}
                    </div>
                    <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 12, color: "#9A9384", marginBottom: 12 }}>
                      Publications RAlabs could pursue for seeding in this niche
                    </div>
                    <div className="grid gap-2.5" style={{ gridTemplateColumns: "repeat(3, minmax(0,1fr))" }}>
                      {aiData.recs.map((r, i) => (
                        <div key={i} style={{ border: `1px solid ${RULE}`, borderRadius: 12, padding: "12px 14px" }}>
                          <div style={{ fontFamily: "Georgia, serif", fontSize: 14, fontWeight: 700, color: INK, marginBottom: 3 }}>
                            {r.name}
                          </div>
                          <div style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 12, color: STONE, lineHeight: 1.4 }}>
                            {r.desc}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="text-center mt-8" style={{ fontFamily: "-apple-system, Helvetica Neue, Arial, sans-serif", fontSize: 12, color: "#9A9384", letterSpacing: 1 }}>
          RALABS.CO &nbsp;&middot;&nbsp; SUBSTACK MANAGEMENT &amp; BRAND ACTIVATIONS
        </div>
      </div>
    </div>
  );
}
