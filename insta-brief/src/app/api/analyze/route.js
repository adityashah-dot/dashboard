import { NextResponse } from "next/server";
import { extractInstagramReel, parseInstagramUrl } from "@/lib/instagram";
import { saveBrief } from "@/lib/storage";
import { generateBriefSummary } from "@/lib/summarizer";

export const maxDuration = 60;

export async function POST(req) {
  try {
    const body = await req.json();
    const { url, manualCaption, geminiApiKey } = body || {};

    if (!url || !url.trim()) {
      return NextResponse.json({ error: "Instagram URL is required." }, { status: 400 });
    }

    const parsed = parseInstagramUrl(url);
    if (!parsed.valid) {
      return NextResponse.json(
        { error: "Please paste a valid Instagram Reel or Post URL (e.g. https://www.instagram.com/reel/...)." },
        { status: 400 }
      );
    }

    let extracted;
    if (manualCaption && manualCaption.trim()) {
      extracted = {
        url: url.trim(),
        canonicalUrl: parsed.cleanUrl,
        shortcode: parsed.shortcode,
        creatorHandle: "@instagram",
        creatorName: "Instagram Creator",
        rawCaption: manualCaption.trim(),
        extractionMethod: "meta-fetch"
      };
    } else {
      extracted = await extractInstagramReel(url);
    }

    const summaryResult = await generateBriefSummary(extracted, geminiApiKey);

    const brief = {
      id: `${parsed.shortcode}-${Date.now()}`,
      url: url.trim(),
      canonicalUrl: extracted.canonicalUrl,
      shortcode: parsed.shortcode,
      creatorHandle: extracted.creatorHandle,
      creatorName: extracted.creatorName,
      title: summaryResult.title,
      summary: summaryResult.summary,
      keyPoints: summaryResult.keyPoints,
      mentionedLinks: summaryResult.mentionedLinks,
      tags: summaryResult.tags,
      rawCaption: extracted.rawCaption,
      thumbnailUrl: extracted.thumbnailUrl,
      videoUrl: extracted.videoUrl,
      postedAt: extracted.postedAt,
      extractionMethod: manualCaption?.trim() ? "manual" : extracted.extractionMethod,
      aiEnhanced: summaryResult.aiEnhanced,
      createdAt: new Date().toISOString()
    };

    const briefs = await saveBrief(brief);
    return NextResponse.json({ brief, briefs });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to analyze Instagram URL.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
