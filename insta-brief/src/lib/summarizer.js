function heuristicSummarize(data) {
  const caption = data.rawCaption.trim();
  const lines = caption
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  // Extract hashtags
  const tagMatches = caption.match(/#[A-Za-z0-9_]+/g) || [];
  const tags = Array.from(new Set(tagMatches.map((t) => t.slice(1)))).slice(0, 8);

  // Extract explicit URLs
  const urlMatches = caption.match(/https?:\/\/[^\s)]+/g) || [];
  const mentionedLinks = urlMatches.map((url) => ({
    label: url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0],
    url
  }));

  // Extract numbered or bulleted items
  const bulletLines = lines.filter((l) => /^(\d+[.)]|[-•*]|\u2022)/.test(l));
  const cleanLines = lines.filter((l) => !l.startsWith("#"));

  const titleCandidate =
    cleanLines.find((l) => l.length > 12 && !l.toLowerCase().startsWith("comment ")) ||
    `Instagram Brief by ${data.creatorHandle}`;

  const title =
    titleCandidate.length > 78 ? `${titleCandidate.slice(0, 75).trim()}...` : titleCandidate;

  const summarySource = cleanLines
    .filter((l) => !l.toLowerCase().includes("comment \"") && !l.toLowerCase().includes("follow for more"))
    .slice(0, 4)
    .join(" ");

  const summary =
    summarySource.length > 260
      ? `${summarySource.slice(0, 257).trim()}...`
      : summarySource || caption.slice(0, 220);

  const keyPoints =
    bulletLines.length > 0
      ? bulletLines.slice(0, 6)
      : cleanLines
          .filter((l) => l !== titleCandidate && l.length > 15)
          .slice(0, 4);

  return {
    title,
    summary,
    keyPoints: keyPoints.length > 0 ? keyPoints : [summary],
    mentionedLinks,
    tags: tags.length > 0 ? tags : ["instagram", "reel"],
    aiEnhanced: false
  };
}

export async function generateBriefSummary(data, apiKeyOverride) {
  const apiKey = apiKeyOverride?.trim() || process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return heuristicSummarize(data);
  }

  const prompt = `You are an expert content analyst. Given an Instagram Reel/Post caption and metadata, produce a clean, structured JSON brief.

Creator: ${data.creatorHandle} (${data.creatorName})
Canonical URL: ${data.canonicalUrl}
Caption:
"""
${data.rawCaption}
"""

Return ONLY valid JSON matching this exact schema:
{
  "title": "Concise 5-10 word headline summarizing the post",
  "summary": "Clear 2-3 sentence executive summary of what the post teaches, announces, or showcases.",
  "keyPoints": ["Bullet 1", "Bullet 2", "..."],
  "mentionedLinks": [
    { "label": "Tool, repo, or resource name", "url": "optional URL if present", "context": "short 3-6 word description" }
  ],
  "tags": ["tag1", "tag2"]
}`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.2
          }
        })
      }
    );

    if (!response.ok) {
      return heuristicSummarize(data);
    }

    const payload = await response.json();
    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      return heuristicSummarize(data);
    }

    const parsed = JSON.parse(text);
    return {
      title: typeof parsed.title === "string" && parsed.title ? parsed.title : `Brief by ${data.creatorHandle}`,
      summary: typeof parsed.summary === "string" ? parsed.summary : data.rawCaption.slice(0, 220),
      keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints.map(String) : [],
      mentionedLinks: Array.isArray(parsed.mentionedLinks) ? parsed.mentionedLinks : [],
      tags: Array.isArray(parsed.tags) ? parsed.tags.map(String) : [],
      aiEnhanced: true
    };
  } catch {
    return heuristicSummarize(data);
  }
}
