import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const BRIEFS_FILE = path.join(DATA_DIR, "briefs.json");

const SEED_BRIEFS = [
  {
    id: "seed-Dg96EM4vluo",
    url: "https://www.instagram.com/reel/Dg96EM4vluo/?bqrl=ZHhwNzgzaDU3ODFo",
    canonicalUrl: "https://www.instagram.com/sahni.ai/reel/Dg96EM4vluo/",
    shortcode: "Dg96EM4vluo",
    creatorHandle: "@sahni.ai",
    creatorName: "Divjot Sahni",
    title: "4 GitHub Repos Turning One Coding Agent Into a Full Dev Team",
    summary:
      "Divjot Sahni (@sahni.ai) highlights four open-source/GitHub repositories designed to expand a single AI coding agent into a full development workflow covering codebase mapping, video generation, real code execution, and specialist delegation.",
    keyPoints: [
      "Craft — Maps your codebase once so your coding agent stops re-exploring from zero on every task.",
      "OpenMontage — Turns a coding agent into a full video production studio.",
      "Code-interpreter — Gives your agent an actual functioning code interpreter to run real code instead of guessing.",
      "Agency-agents — Provides 232 specialist agents across 16 domains, summoned by name."
    ],
    mentionedLinks: [
      { label: "Craft", context: "Codebase mapping repo" },
      { label: "OpenMontage", context: "Video production studio for coding agents" },
      { label: "Code-interpreter", context: "Real code execution environment" },
      { label: "Agency-agents", context: "232 specialist agents across 16 domains" }
    ],
    tags: ["AItools", "github", "automation", "solopreneur", "codingagents"],
    rawCaption:
      "4 GitHub repos that turn one coding agent into a full dev team. Craft maps your codebase once so your agent stops starting from zero. OpenMontage turns your coding agent into a full video production studio. Code-interpreter builds an actual functioning code-interpreter for your agent, so it runs real code instead of guessing. Agency-agents hands you 232 specialist agents across 16 domains, summoned by name.",
    postedAt: "2026-12-15",
    extractionMethod: "playwright",
    aiEnhanced: true,
    createdAt: "2026-12-15T13:30:00.000Z",
    notes: "Sample brief from initial Reel check."
  }
];

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(BRIEFS_FILE);
  } catch {
    await fs.writeFile(BRIEFS_FILE, JSON.stringify(SEED_BRIEFS, null, 2), "utf8");
  }
}

export async function readBriefs() {
  await ensureStore();
  const raw = await fs.readFile(BRIEFS_FILE, "utf8");
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveBrief(brief) {
  const briefs = await readBriefs();
  const filtered = briefs.filter((b) => b.shortcode !== brief.shortcode && b.id !== brief.id);
  const updated = [brief, ...filtered];
  await fs.writeFile(BRIEFS_FILE, JSON.stringify(updated, null, 2), "utf8");
  return updated;
}

export async function deleteBrief(id) {
  const briefs = await readBriefs();
  const updated = briefs.filter((b) => b.id !== id);
  await fs.writeFile(BRIEFS_FILE, JSON.stringify(updated, null, 2), "utf8");
  return updated;
}

export async function updateBriefNotes(id, notes) {
  const briefs = await readBriefs();
  let updatedItem = null;
  const updated = briefs.map((b) => {
    if (b.id === id) {
      updatedItem = { ...b, notes };
      return updatedItem;
    }
    return b;
  });
  if (updatedItem) {
    await fs.writeFile(BRIEFS_FILE, JSON.stringify(updated, null, 2), "utf8");
  }
  return updatedItem;
}
