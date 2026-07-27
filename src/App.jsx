import React, { useState, useMemo, useEffect } from "react";
import { Globe2, Mail, Code2, Sparkles, Loader2, Sun, Moon, Clock, ArrowRightLeft, Plus, Trash2, X } from "lucide-react";

// ---------------------------------------------------------------------------
// DESIGN TOKENS — fourth identity in the portfolio family: a "twilight
// bridge" direction, since the tool literally bridges two timezones/two
// audiences (Israeli team, international client). Deep teal-navy dusk
// background with a warm gold accent, evoking a sunset/sunrise handoff.
// Twilight #12222E / Panel #1A2E3B / Text #F3EFE4 / Muted #7E93A0
// Fintech (Sky) #4A90D9 / SaaS (Aqua) #2DD4BF / IT (Dusk) #E3A93B
// Display: Space Grotesk. Body: Inter. Data: JetBrains Mono.
// ---------------------------------------------------------------------------

const FONT_IMPORT_URL =
  "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500;600&display=swap";

const BG = "#12222E";
const PANEL = "#1A2E3B";
const TXT = "#F3EFE4";
const MUTED = "#7E93A0";
const BORDER = "#2B4353";
const GOLD = "#E3A93B";

const SECTORS = {
  fintech: {
    label: "Fintech / Payments",
    accent: "#4A90D9",
    clientTz: "Europe/London",
    clientLabel: "London",
    accounts: [
      {
        id: "fx1", name: "Northgate Retail Group", tier: "Enterprise",
        weekendNotes: "3DS2 migration friction ongoing, support tickets up 30%, technical deep dive scheduled but not until next week. auth rate stable, 2 incidents still open. client asked about fraud roadmap.",
        technicalNote: "Deployed 3DS2 compliance patch v2.3 to staging — added retry logic for soft declines, reduced auth latency by ~80ms. Monitoring auth rate over next 48h before prod rollout. Two open incidents relate to legacy webhook timeout, fix queued for next sprint.",
      },
      {
        id: "fx2", name: "Bloom & Co Marketplace", tier: "Mid-Market",
        weekendNotes: "everything healthy, prepping for their EU expansion next month. CFO engaged and happy. need to send EU checkout requirements before their planning meeting monday morning.",
        technicalNote: "Provisioned EU payment rails and added SEPA direct debit support to checkout SDK v4.1. Client-side webhook config still pending on their end — sent setup docs, awaiting confirmation of test environment credentials.",
      },
    ],
  },
  saas: {
    label: "SaaS Product",
    accent: "#2DD4BF",
    clientTz: "America/New_York",
    clientLabel: "New York",
    accounts: [
      {
        id: "sa1", name: "Wavelength Studios", tier: "Team",
        weekendNotes: "very happy account, loving the new AI editing suite. asked about enterprise tier and case study participation. want to follow up with pricing before they make a decision, ideally before their internal budget review monday.",
        technicalNote: "Shipped AI auto-captioning pipeline v2 — reduced render time by 35% via GPU batching. Feature flag rollout to Team tier begins this week, full availability expected by Wednesday.",
      },
      {
        id: "sa4", name: "Fernway Learning", tier: "Business",
        weekendNotes: "renewal in 30 days, client explicitly unsure about renewing. two export quality tickets still open, very frustrated. need a manager looped in before monday if possible.",
        technicalNote: "Root-caused the export quality issue to a codec mismatch in the H.264 encoder. Patch deployed to staging, targeting production release Monday morning pending final QA pass over the weekend.",
      },
    ],
  },
  it: {
    label: "Enterprise IT / ITSM",
    accent: "#E3A93B",
    clientTz: "America/Chicago",
    clientLabel: "Chicago",
    accounts: [
      {
        id: "it1", name: "Cardinal Health Systems", tier: "Enterprise",
        weekendNotes: "rolling out AI ticket triage agent to 3 more departments next quarter. IT director asked detailed governance questions, need documentation sent before their internal review monday.",
        technicalNote: "Deployed L1 triage agent v1.4 with an expanded intent classifier and added audit logging for all autonomous actions, per the client's governance request. Documentation package being finalized.",
      },
      {
        id: "it2", name: "Union Freight Logistics", tier: "Mid-Market",
        weekendNotes: "backlog has tripled since their admin left in Q2, automation adoption very low. this is becoming a churn risk. need to propose an onboarding session before things get worse.",
        technicalNote: "Automation adoption blocked by a missing SSO configuration on the client's side. Onboarding session queued for next week; prepared a backlog triage script to bulk-close stale tickets pending client confirmation.",
      },
    ],
  },
};

const FALLBACK_BRIDGE = {
  fx1: { subject: "Quick update before the weekend — Northgate", body: "Hi team,\n\nWanted to get you a status update before we head into our weekend (we're back online Sunday morning Israel time, which should still line up with your Monday).\n\nAuthorization rates remain stable through the 3DS2 migration. We have two open items on the incident side that our engineering team is actively working — no action needed on your end. The technical deep dive you requested is confirmed for early next week, and I'll follow up Sunday with a firm time.\n\nHave a great weekend, and I'll be in touch first thing Sunday.\n\nBest,\n[Your name]", timingNote: "Sent Thursday afternoon Israel time, ahead of the Friday-Saturday gap." },
  fx2: { subject: "EU checkout requirements — ahead of your Monday planning", body: "Hi team,\n\nAhead of your planning session Monday, here's what we'll need on our side to support the EU expansion: local payment method configuration, SEPA direct debit setup, and updated webhook endpoints for the EU region. I've attached the technical requirements doc.\n\nWe're off for the weekend starting Friday (Israel time) but I wanted to make sure you had everything needed before your Monday meeting. I'll be back online Sunday morning if anything comes up before then.\n\nLooking forward to the expansion — excited for this one.\n\nBest,\n[Your name]", timingNote: "Sent Thursday, giving the client the full weekend to review before their Monday meeting." },
  sa1: { subject: "Enterprise tier info — ahead of your budget review", body: "Hi,\n\nSending along the enterprise tier details we discussed, ahead of your budget review Monday. I've included pricing and a feature comparison so your team has everything needed to evaluate.\n\nAlso — we'd love to move forward on the case study whenever works for you. No rush, just wanted to keep it on your radar.\n\nWe're off for the weekend (Israel time) but I'm back online Sunday if any questions come up before your Monday review.\n\nBest,\n[Your name]", timingNote: "Sent Thursday to give the client the weekend to review before Monday's budget meeting." },
  sa4: { subject: "Update on your open tickets — Fernway", body: "Hi,\n\nWanted to give you a direct update before the weekend. We've identified the root cause of the export quality issue — a codec mismatch — and a fix is in QA now, targeting release Monday morning.\n\nI've also looped in my manager given the upcoming renewal date, and we'll have a dedicated call set up early next week to make sure everything is resolved to your satisfaction.\n\nI know this has been frustrating, and I appreciate your patience. We're off for the weekend Israel-side but I'll follow up personally first thing Sunday.\n\nBest,\n[Your name]", timingNote: "Sent Thursday — proactively addressing the renewal-risk conversation before the weekend gap." },
  it1: { subject: "Governance documentation — ahead of your Monday review", body: "Hi team,\n\nAhead of your internal review Monday, I'm finalizing the governance and audit trail documentation for the L1 triage agent rollout and will have it to you by end of day tomorrow (Friday, Israel time).\n\nWe're off for the weekend starting Friday evening but I'll check email Sunday morning in case anything urgent comes up before your Monday review.\n\nExcited about the expanded rollout — let's talk details early next week.\n\nBest,\n[Your name]", timingNote: "Sent Thursday to leave a buffer before the Friday deadline and the client's Monday review." },
  it2: { subject: "Proposing an onboarding session — Union Freight", body: "Hi,\n\nI wanted to flag something before the weekend: we've noticed your ticket backlog has grown significantly, and automation adoption has been low, largely because of a missing SSO configuration on your end.\n\nI'd like to propose a dedicated onboarding session next week to get this resolved. In the meantime, we've prepared a script to help triage and close stale tickets — happy to run it with your team's sign-off.\n\nWe're off for the weekend Israel-side, back online Sunday morning if you'd like to get ahead of scheduling.\n\nBest,\n[Your name]", timingNote: "Sent Thursday — proactively raising a risk before it compounds over the weekend gap." },
};

const FALLBACK_TRANSLATE = {
  fx1: { clientSummary: "We've deployed an update that strengthens how payment verification is handled under the new industry-standard security requirement (3DS2), which should reduce cases where legitimate payments were previously being declined unnecessarily. We're closely monitoring performance over the next two days before rolling it out fully.", businessImpact: "This should reduce false declines and the associated support burden your team has been seeing since the migration." },
  fx2: { clientSummary: "We've enabled support for a widely-used European payment method (SEPA direct debit) and prepared the infrastructure needed for your EU launch. The remaining step is a quick configuration on your side, for which we've sent setup instructions.", businessImpact: "This unblocks your EU checkout launch — the only remaining dependency is a short configuration step on your team's side." },
  sa1: { clientSummary: "We've upgraded the auto-captioning feature to process video significantly faster, thanks to improvements in how we use processing hardware behind the scenes. This is rolling out to your plan tier this week.", businessImpact: "Faster captioning means shorter turnaround time on your content pipeline, starting this week." },
  sa4: { clientSummary: "We identified the exact cause of the export quality issue you reported — a mismatch in how video is encoded — and a fix is being tested now, targeting release Monday.", businessImpact: "This directly resolves the issue behind your two open tickets, with a fix expected in production by Monday." },
  it1: { clientSummary: "We've upgraded the AI ticket-triage agent with better request understanding and added detailed logging of every automated action it takes, directly addressing the governance and oversight questions you raised.", businessImpact: "This gives your team full visibility and audit trail over what the AI agent does autonomously — supporting your compliance requirements as you expand its use." },
  it2: { clientSummary: "We found that automation hasn't been working as expected because of a missing single sign-on configuration on your end — not a product issue. We've prepared a session to help get this set up, plus a tool to help clear the current ticket backlog.", businessImpact: "Resolving this configuration gap should unblock automation and start reducing the backlog that's built up." },
};

const STORAGE_KEY = "bridge-custom-accounts";

function AddAccountForm({ sectorKey, accent, onCancel, onSave }) {
  const [name, setName] = useState("");
  const [tier, setTier] = useState("Mid-Market");
  const [weekendNotes, setWeekendNotes] = useState("");
  const [technicalNote, setTechnicalNote] = useState("");
  const [saving, setSaving] = useState(false);

  const canSave = name.trim();

  async function handleSave() {
    if (!canSave) return;
    setSaving(true);
    await onSave({
      id: `custom-${Date.now()}`,
      sectorKey,
      name: name.trim(),
      tier,
      weekendNotes: weekendNotes.trim(),
      technicalNote: technicalNote.trim(),
      isCustom: true,
    });
    setSaving(false);
  }

  const fieldStyle = {
    width: "100%", background: BG, border: `1px solid ${BORDER}`, borderRadius: 6,
    padding: "9px 10px", color: TXT, fontFamily: "'Inter', sans-serif", fontSize: 13,
  };
  const labelStyle = { fontFamily: "'Inter', sans-serif", fontSize: 10, color: MUTED, display: "block", marginBottom: 5, letterSpacing: 0.4, textTransform: "uppercase" };

  return (
    <div style={{ background: BG, border: `1px dashed ${accent}`, borderRadius: 10, padding: 16, marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 15, color: TXT }}>New account</div>
        <button onClick={onCancel} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}>
          <X size={16} />
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 10, marginBottom: 10 }}>
        <div>
          <label style={labelStyle}>Account name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Halcyon Freight Co" style={fieldStyle} />
        </div>
        <div>
          <label style={labelStyle}>Tier</label>
          <select value={tier} onChange={(e) => setTier(e.target.value)} style={fieldStyle}>
            {["SMB", "Team", "Mid-Market", "Business", "Enterprise"].map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div style={{ marginBottom: 10 }}>
        <label style={labelStyle}>Weekend status notes (for Weekend Bridge Update)</label>
        <textarea value={weekendNotes} onChange={(e) => setWeekendNotes(e.target.value)} rows={2} placeholder="Raw notes on the account's current status…" style={{ ...fieldStyle, resize: "vertical" }} />
      </div>

      <div style={{ marginBottom: 14 }}>
        <label style={labelStyle}>Technical note (for Technical → Client Translator)</label>
        <textarea value={technicalNote} onChange={(e) => setTechnicalNote(e.target.value)} rows={2} placeholder="Raw engineering note to translate…" style={{ ...fieldStyle, resize: "vertical" }} />
      </div>

      <button
        onClick={handleSave}
        disabled={!canSave || saving}
        style={{
          display: "flex", alignItems: "center", gap: 6, background: canSave ? accent : "#3A4C58",
          color: "#12222E", border: "none", borderRadius: 6, padding: "9px 14px", fontSize: 13, fontWeight: 600,
          cursor: canSave && !saving ? "pointer" : "default", fontFamily: "'Inter', sans-serif",
        }}
      >
        {saving ? <Loader2 size={13} className="spin" /> : <Plus size={13} />}
        {saving ? "Saving…" : "Save account"}
      </button>
    </div>
  );
}

function getTimeInZone(tz) {
  const now = new Date();
  const timeStr = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(now);
  const hour = parseInt(new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", hour12: false }).format(now), 10);
  const dayStr = new Intl.DateTimeFormat("en-US", { timeZone: tz, weekday: "short" }).format(now);
  const isDay = hour >= 7 && hour < 19;
  return { timeStr, dayStr, isDay };
}

function TimeBadge({ label, tz, accent }) {
  const [time, setTime] = useState(() => getTimeInZone(tz));
  useEffect(() => {
    const interval = setInterval(() => setTime(getTimeInZone(tz)), 30000);
    return () => clearInterval(interval);
  }, [tz]);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, background: PANEL, border: `1px solid ${BORDER}`, borderRadius: 10, padding: "8px 14px" }}>
      {time.isDay ? <Sun size={15} color={GOLD} /> : <Moon size={15} color={MUTED} />}
      <div>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, color: MUTED, letterSpacing: 0.3, textTransform: "uppercase" }}>{label} · {time.dayStr}</div>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 15, fontWeight: 600, color: TXT }}>{time.timeStr}</div>
      </div>
    </div>
  );
}

export default function TechAMBridge() {
  const [sectorKey, setSectorKey] = useState("fintech");
  const [mode, setMode] = useState("bridge"); // "bridge" | "translate"
  const [customAccounts, setCustomAccounts] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [accountId, setAccountId] = useState(SECTORS.fintech.accounts[0].id);
  const [input, setInput] = useState(SECTORS.fintech.accounts[0].weekendNotes);
  const [output, setOutput] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get(STORAGE_KEY, false);
        if (result && result.value) setCustomAccounts(JSON.parse(result.value));
      } catch (e) {
        // key doesn't exist yet — start empty
      }
    })();
  }, []);

  const sector = SECTORS[sectorKey];
  const allAccountsInSector = useMemo(
    () => [...sector.accounts, ...customAccounts.filter((a) => a.sectorKey === sectorKey)],
    [sector, customAccounts, sectorKey]
  );
  const account = useMemo(
    () => allAccountsInSector.find((a) => a.id === accountId) || allAccountsInSector[0],
    [allAccountsInSector, accountId]
  );

  function setInputForMode(acc, m) {
    setInput((m === "bridge" ? acc.weekendNotes : acc.technicalNote) || "");
  }

  function handleSectorChange(key) {
    setSectorKey(key);
    const firstAccount = SECTORS[key].accounts[0];
    setAccountId(firstAccount.id);
    setInputForMode(firstAccount, mode);
    setOutput(null);
    setError(null);
    setShowAddForm(false);
  }

  function handleModeChange(m) {
    setMode(m);
    setInputForMode(account, m);
    setOutput(null);
    setError(null);
  }

  function handleAccountChange(id) {
    setAccountId(id);
    const acc = allAccountsInSector.find((a) => a.id === id);
    setInputForMode(acc, mode);
    setOutput(null);
    setError(null);
  }

  async function handleSaveNewAccount(newAccount) {
    const updated = [...customAccounts, newAccount];
    setCustomAccounts(updated);
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify(updated), false);
    } catch (e) {}
    setShowAddForm(false);
    setAccountId(newAccount.id);
    setInputForMode(newAccount, mode);
    setOutput(null);
    setError(null);
  }

  async function handleDeleteAccount(id) {
    const updated = customAccounts.filter((a) => a.id !== id);
    setCustomAccounts(updated);
    try {
      await window.storage.set(STORAGE_KEY, JSON.stringify(updated), false);
    } catch (e) {}
    const remaining = [...sector.accounts, ...updated.filter((a) => a.sectorKey === sectorKey)];
    const next = remaining[0];
    setAccountId(next.id);
    setInputForMode(next, mode);
    setOutput(null);
  }

  async function generate() {
    if (!input.trim()) {
      setError("Add some notes first.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const prompt = mode === "bridge"
        ? `You are an assistant for an account manager working at an Israeli tech company (work week Sunday-Thursday) whose client is based in ${sector.clientLabel} (work week Monday-Friday). Write a short, professional status-update email to send to the client on a Thursday afternoon (Israel time), bridging the gap before the client's Monday. It should proactively cover what's in progress, set clear expectations about availability over the weekend, and reassure the client nothing is being dropped. Respond with ONLY valid JSON (no markdown fences, no preamble):
{
  "subject": "email subject line",
  "body": "full email body, professional tone, 120-180 words",
  "timingNote": "one sentence on why this timing/framing matters"
}
Account: ${account.name} (${account.tier}, ${sector.label})
Raw status notes: ${input}`
        : `You are an assistant that translates technical engineering notes into a clear, non-technical, client-facing explanation for a customer success context. Respond with ONLY valid JSON (no markdown fences, no preamble):
{
  "clientSummary": "2-3 sentences, plain language, no jargon, suitable to send directly to a non-technical client stakeholder",
  "businessImpact": "one sentence on why this matters to the client's business"
}
Account: ${account.name} (${account.tier}, ${sector.label})
Raw technical note: ${input}`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!response.ok) throw new Error("API not reachable outside Claude.ai");
      const data = await response.json();
      const text = data.content.map((b) => b.text || "").join("\n");
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      setOutput(parsed);
    } catch (e) {
      const fallbackSet = mode === "bridge" ? FALLBACK_BRIDGE : FALLBACK_TRANSLATE;
      const fallback = fallbackSet[account.id];
      const expectedInput = (mode === "bridge" ? account.weekendNotes : account.technicalNote) || "";
      if (fallback && input.trim() === expectedInput.trim()) {
        setOutput({ ...fallback, isFallback: true });
      } else {
        setError("Live generation isn't available outside Claude.ai for edited notes. Open this project inside Claude.ai to see it generated live.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100%", background: BG, padding: "28px 24px 48px", fontFamily: "'Inter', sans-serif" }}>
      <link rel="stylesheet" href={FONT_IMPORT_URL} />
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spin { animation: spin 0.8s linear infinite; }
        * { box-sizing: border-box; }
        textarea:focus, select:focus { outline: none; }
        textarea::placeholder { color: #4E6474; }
      `}</style>

      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
          <Globe2 size={20} color={GOLD} />
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 24, color: TXT }}>
            Israeli Tech AM Bridge
          </div>
        </div>
        <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: MUTED, marginBottom: 18 }}>
          Bridges the Sun–Thu / Mon–Fri work-week gap, and translates technical updates into client-ready language
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: 20, alignItems: "center", flexWrap: "wrap" }}>
          <TimeBadge label="Israel" tz="Asia/Jerusalem" accent={sector.accent} />
          <ArrowRightLeft size={16} color={MUTED} />
          <TimeBadge label={sector.clientLabel} tz={sector.clientTz} accent={sector.accent} />
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          {Object.entries(SECTORS).map(([key, s]) => (
            <button
              key={key}
              onClick={() => handleSectorChange(key)}
              style={{
                fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 13,
                padding: "9px 16px", borderRadius: 9, cursor: "pointer",
                border: sectorKey === key ? `1px solid ${s.accent}` : `1px solid ${BORDER}`,
                background: sectorKey === key ? `${s.accent}1A` : "transparent",
                color: sectorKey === key ? TXT : MUTED,
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          <button
            onClick={() => handleModeChange("bridge")}
            style={{
              display: "flex", alignItems: "center", gap: 7, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: 13,
              padding: "9px 16px", borderRadius: 9, cursor: "pointer",
              border: mode === "bridge" ? `1px solid ${GOLD}` : `1px solid ${BORDER}`,
              background: mode === "bridge" ? `${GOLD}1A` : "transparent",
              color: mode === "bridge" ? TXT : MUTED,
            }}
          >
            <Mail size={14} /> Weekend Bridge Update
          </button>
          <button
            onClick={() => handleModeChange("translate")}
            style={{
              display: "flex", alignItems: "center", gap: 7, fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: 13,
              padding: "9px 16px", borderRadius: 9, cursor: "pointer",
              border: mode === "translate" ? `1px solid ${GOLD}` : `1px solid ${BORDER}`,
              background: mode === "translate" ? `${GOLD}1A` : "transparent",
              color: mode === "translate" ? TXT : MUTED,
            }}
          >
            <Code2 size={14} /> Technical → Client Translator
          </button>
        </div>

        <div style={{ background: PANEL, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 18, marginBottom: 20 }}>
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end", marginBottom: 14 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: MUTED, display: "block", marginBottom: 6, letterSpacing: 0.3, textTransform: "uppercase" }}>
                Account
              </label>
              <select
                value={account.id}
                onChange={(e) => handleAccountChange(e.target.value)}
                style={{
                  width: "100%", background: BG, border: `1px solid ${BORDER}`, borderRadius: 8,
                  padding: "10px 12px", color: TXT, fontFamily: "'Inter', sans-serif", fontSize: 14,
                }}
              >
                {allAccountsInSector.map((a) => (
                  <option key={a.id} value={a.id}>{a.name} — {a.tier}{a.isCustom ? " (custom)" : ""}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              style={{
                display: "flex", alignItems: "center", gap: 6, background: showAddForm ? BG : GOLD,
                color: showAddForm ? TXT : "#12222E", border: showAddForm ? `1px solid ${BORDER}` : "none",
                borderRadius: 8, padding: "9px 12px", fontSize: 13, fontWeight: 600, cursor: "pointer",
                fontFamily: "'Inter', sans-serif", whiteSpace: "nowrap",
              }}
            >
              <Plus size={14} /> Add account
            </button>
            {account.isCustom && (
              <button
                onClick={() => handleDeleteAccount(account.id)}
                title="Remove this account"
                style={{ background: BG, border: `1px solid ${BORDER}`, borderRadius: 8, padding: "9px 10px", cursor: "pointer", color: "#E08383" }}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>

          {showAddForm && (
            <AddAccountForm sectorKey={sectorKey} accent={sector.accent} onCancel={() => setShowAddForm(false)} onSave={handleSaveNewAccount} />
          )}

          <label style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: MUTED, display: "block", marginBottom: 6, letterSpacing: 0.3, textTransform: "uppercase" }}>
            {mode === "bridge" ? "Raw account status notes" : "Raw technical/engineering note"}
          </label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={5}
            style={{
              width: "100%", background: BG, border: `1px solid ${BORDER}`, borderRadius: 8,
              padding: 12, color: "#DCE6EA", fontFamily: "'Inter', sans-serif", fontSize: 13, lineHeight: 1.5, resize: "vertical",
            }}
          />

          <button
            onClick={generate}
            disabled={loading}
            style={{
              marginTop: 14, display: "flex", alignItems: "center", gap: 8,
              background: GOLD, color: "#12222E", border: "none", borderRadius: 8,
              padding: "10px 16px", fontSize: 13, fontWeight: 600, cursor: loading ? "default" : "pointer",
              fontFamily: "'Inter', sans-serif", opacity: loading ? 0.75 : 1,
            }}
          >
            {loading ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
            {loading ? "Generating…" : mode === "bridge" ? "Generate weekend update" : "Translate for client"}
          </button>
        </div>

        {error && <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#E08383", marginBottom: 20 }}>{error}</div>}

        {output && mode === "bridge" && (
          <div style={{ background: PANEL, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 22 }}>
            {output.isFallback && (
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, color: MUTED, marginBottom: 14, letterSpacing: 0.3, textTransform: "uppercase" }}>
                Example output — live generation runs inside Claude.ai
              </div>
            )}
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 15, color: TXT, marginBottom: 12 }}>
              {output.subject}
            </div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#DCE6EA", lineHeight: 1.7, whiteSpace: "pre-line", marginBottom: 16, paddingBottom: 16, borderBottom: `1px solid ${BORDER}` }}>
              {output.body}
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
              <Clock size={14} color={GOLD} style={{ marginTop: 2, flexShrink: 0 }} />
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: MUTED, lineHeight: 1.5 }}>{output.timingNote}</div>
            </div>
          </div>
        )}

        {output && mode === "translate" && (
          <div style={{ background: PANEL, border: `1px solid ${BORDER}`, borderRadius: 12, padding: 22 }}>
            {output.isFallback && (
              <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 10, color: MUTED, marginBottom: 14, letterSpacing: 0.3, textTransform: "uppercase" }}>
                Example output — live generation runs inside Claude.ai
              </div>
            )}
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: sector.accent, fontWeight: 600, letterSpacing: 0.4, textTransform: "uppercase", marginBottom: 8 }}>
              Client-facing summary
            </div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 14, color: "#DCE6EA", lineHeight: 1.6, marginBottom: 18, paddingBottom: 18, borderBottom: `1px solid ${BORDER}` }}>
              {output.clientSummary}
            </div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 11, color: GOLD, fontWeight: 600, letterSpacing: 0.4, textTransform: "uppercase", marginBottom: 8 }}>
              Why it matters
            </div>
            <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#DCE6EA", lineHeight: 1.5 }}>
              {output.businessImpact}
            </div>
          </div>
        )}

        {!output && !error && (
          <div style={{ fontFamily: "'Inter', sans-serif", fontSize: 12, color: MUTED, textAlign: "center", padding: 24 }}>
            {mode === "bridge" ? "Select an account, review the notes, then generate the weekend update." : "Select an account, review the technical note, then translate it for the client."}
          </div>
        )}
      </div>
    </div>
  );
}
