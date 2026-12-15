import { NextResponse } from "next/server";
import { extractInstagramReel, parseInstagramUrl } from "@/lib/instagram";

export const maxDuration = 60;

function isAllowedCdnUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    return (
      host.endsWith("cdninstagram.com") ||
      host.endsWith("fbcdn.net") ||
      host.endsWith("instagram.com")
    );
  } catch {
    return false;
  }
}

async function fetchVideoStream(videoUrl) {
  if (!isAllowedCdnUrl(videoUrl)) return null;
  const res = await fetch(videoUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      Referer: "https://www.instagram.com/"
    }
  });
  return res.ok ? res : null;
}

export async function GET(req) {
  try {
    const videoUrlParam = req.nextUrl.searchParams.get("videoUrl") || "";
    const reelUrlParam = req.nextUrl.searchParams.get("reelUrl") || "";
    const shortcodeParam = req.nextUrl.searchParams.get("shortcode") || "reel";

    let videoRes = null;

    if (videoUrlParam) {
      videoRes = await fetchVideoStream(videoUrlParam);
    }

    // If cached CDN URL is missing or expired, re-extract from the Reel URL
    if (!videoRes && reelUrlParam) {
      const parsed = parseInstagramUrl(reelUrlParam);
      if (!parsed.valid) {
        return NextResponse.json({ error: "Invalid Instagram Reel URL." }, { status: 400 });
      }
      const extracted = await extractInstagramReel(reelUrlParam);
      if (extracted.videoUrl) {
        videoRes = await fetchVideoStream(extracted.videoUrl);
      }
    }

    if (!videoRes || !videoRes.body) {
      return NextResponse.json(
        { error: "Could not find a downloadable MP4 video for this post." },
        { status: 404 }
      );
    }

    const safeShortcode = shortcodeParam.replace(/[^A-Za-z0-9_-]/g, "") || "reel";
    const headers = new Headers();
    headers.set("Content-Type", videoRes.headers.get("content-type") || "video/mp4");
    headers.set("Content-Disposition", `attachment; filename="instabrief-${safeShortcode}.mp4"`);
    const contentLength = videoRes.headers.get("content-length");
    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    return new NextResponse(videoRes.body, {
      status: 200,
      headers
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to download Reel video." },
      { status: 500 }
    );
  }
}
