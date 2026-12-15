import fs from "fs";
import { chromium } from "playwright-core";

const BROWSER_CANDIDATES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe"
];

function findBrowserExecutable() {
  return BROWSER_CANDIDATES.find((candidate) => fs.existsSync(candidate));
}

export function parseInstagramUrl(inputUrl) {
  try {
    const parsed = new URL(inputUrl.trim());
    const host = parsed.hostname.toLowerCase();
    if (!host.includes("instagram.com") && !host.includes("instagr.am")) {
      return { valid: false, cleanUrl: inputUrl, shortcode: "", kind: "reel" };
    }

    const match = parsed.pathname.match(/\/(reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i);
    if (!match) {
      return { valid: false, cleanUrl: inputUrl, shortcode: "", kind: "reel" };
    }

    const rawKind = match[1].toLowerCase();
    const kind = rawKind === "p" ? "p" : rawKind === "tv" ? "tv" : "reel";
    const shortcode = match[2];
    const cleanUrl = `https://www.instagram.com/${kind}/${shortcode}/`;

    return { valid: true, cleanUrl, shortcode, kind };
  } catch {
    return { valid: false, cleanUrl: inputUrl, shortcode: "", kind: "reel" };
  }
}

function cleanOgDescription(ogDesc) {
  if (!ogDesc) return { creatorName: "", caption: "" };

  const metaMatch = ogDesc.match(
    /^\d[\d,.KMB]*\s+likes?,\s+\d[\d,.KMB]*\s+comments?\s+-\s+(.+?)\s+on\s+([A-Za-z]+\s+\d{1,2},\s+\d{4}):\s+"?([\s\S]*)$/
  );

  if (metaMatch) {
    return {
      creatorName: metaMatch[1].trim(),
      postedAt: metaMatch[2].trim(),
      caption: metaMatch[3].replace(/"\.?$/, "").trim()
    };
  }

  return { creatorName: "", caption: ogDesc.trim() };
}

function extractHandleFromTitleOrUrl(ogTitle, canonicalUrl) {
  const urlHandleMatch = canonicalUrl.match(/instagram\.com\/([^/]+)\/(?:reel|p|tv)\//i);
  const urlHandle =
    urlHandleMatch && !["reel", "reels", "p", "tv"].includes(urlHandleMatch[1].toLowerCase())
      ? `@${urlHandleMatch[1]}`
      : "";

  const titleMatch = ogTitle.match(/^(.+?)\s+on\s+Instagram/i);
  const name = titleMatch ? titleMatch[1].trim() : "";

  return {
    handle: urlHandle || (name ? `@${name.replace(/\s+/g, "").toLowerCase()}` : "@instagram"),
    name: name || urlHandle.replace(/^@/, "") || "Instagram Creator"
  };
}

async function extractWithPlaywright(targetUrl, shortcode) {
  const executablePath = findBrowserExecutable();
  if (!executablePath) {
    throw new Error("No local Chrome/Edge executable found for Playwright.");
  }

  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--disable-blink-features=AutomationControlled", "--no-sandbox"]
  });

  try {
    const context = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      viewport: { width: 1280, height: 900 }
    });
    const page = await context.newPage();
    let capturedVideoUrl = "";

    page.on("response", (res) => {
      if (capturedVideoUrl) return;
      const resUrl = res.url();
      const ct = res.headers()["content-type"] || "";
      if (
        (ct.includes("video/mp4") || resUrl.includes(".mp4")) &&
        (resUrl.includes("cdninstagram.com") || resUrl.includes("fbcdn.net"))
      ) {
        capturedVideoUrl = resUrl;
      }
    });

    await page.goto(targetUrl, { waitUntil: "domcontentloaded", timeout: 25000 });
    await page.waitForTimeout(2500);

    try {
      const closeBtn = page.locator('button:has-text("Close"), [aria-label="Close"]').first();
      if (await closeBtn.isVisible({ timeout: 2000 })) {
        await closeBtn.click();
        await page.waitForTimeout(600);
      }
    } catch {
      // Ignore if modal not shown
    }

    const pageData = await page.evaluate(() => {
      const getMeta = (prop) =>
        document.querySelector(`meta[property="${prop}"]`)?.getAttribute("content") ||
        document.querySelector(`meta[name="${prop}"]`)?.getAttribute("content") ||
        "";

      const ogTitle = getMeta("og:title");
      const ogDesc = getMeta("og:description") || getMeta("description");
      const ogUrl = getMeta("og:url");
      const ogImage = getMeta("og:image");
      const ogVideo = getMeta("og:video:secure_url") || getMeta("og:video");
      const videoSrc = document.querySelector("video")?.getAttribute("src") || "";

      const h1Text = document.querySelector("h1")?.textContent?.trim() || "";
      const articleText = document.querySelector("article")?.textContent?.trim() || "";

      return { ogTitle, ogDesc, ogUrl, ogImage, ogVideo, videoSrc, h1Text, articleText };
    });

    let inlineVideoUrl = "";
    if (!capturedVideoUrl && !pageData.ogVideo && (!pageData.videoSrc || pageData.videoSrc.startsWith("blob:"))) {
      const html = await page.content();
      const match = html.match(/"video_url":"(https:[^"]+)"/);
      if (match) {
        inlineVideoUrl = match[1].replace(/\\u0026/g, "&").replace(/\\\//g, "/");
      }
    }

    const resolvedVideoUrl =
      capturedVideoUrl ||
      pageData.ogVideo ||
      (pageData.videoSrc && !pageData.videoSrc.startsWith("blob:") ? pageData.videoSrc : "") ||
      inlineVideoUrl ||
      undefined;

    const canonicalUrl = pageData.ogUrl || targetUrl;
    const { handle, name } = extractHandleFromTitleOrUrl(pageData.ogTitle, canonicalUrl);
    const parsedDesc = cleanOgDescription(pageData.ogDesc);

    const rawCaption =
      pageData.h1Text && pageData.h1Text.length >= parsedDesc.caption.length
        ? pageData.h1Text
        : parsedDesc.caption || pageData.ogTitle || "";

    if (!rawCaption) {
      throw new Error("Instagram returned an empty page or login wall.");
    }

    return {
      url: targetUrl,
      canonicalUrl,
      shortcode,
      creatorHandle: handle,
      creatorName: parsedDesc.creatorName || name,
      rawCaption,
      thumbnailUrl: pageData.ogImage || undefined,
      videoUrl: resolvedVideoUrl,
      postedAt: parsedDesc.postedAt,
      extractionMethod: "playwright"
    };
  } finally {
    await browser.close();
  }
}

async function extractWithMetaFetch(targetUrl, shortcode) {
  const res = await fetch(targetUrl, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
      Accept: "text/html,application/xhtml+xml"
    }
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} while fetching Instagram metadata.`);
  }

  const html = await res.text();
  const pickMeta = (prop) => {
    const regex = new RegExp(
      `<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']*)["']`,
      "i"
    );
    const match = html.match(regex);
    return match ? match[1] : "";
  };

  const ogTitle = pickMeta("og:title");
  const ogDesc = pickMeta("og:description") || pickMeta("description");
  const ogUrl = pickMeta("og:url") || targetUrl;
  const ogImage = pickMeta("og:image");

  const { handle, name } = extractHandleFromTitleOrUrl(ogTitle, ogUrl);
  const parsedDesc = cleanOgDescription(ogDesc);

  if (!parsedDesc.caption && !ogTitle) {
    throw new Error("Could not extract metadata from Instagram URL.");
  }

  return {
    url: targetUrl,
    canonicalUrl: ogUrl,
    shortcode,
    creatorHandle: handle,
    creatorName: parsedDesc.creatorName || name,
    rawCaption: parsedDesc.caption || ogTitle,
    thumbnailUrl: ogImage || undefined,
    postedAt: parsedDesc.postedAt,
    extractionMethod: "meta-fetch"
  };
}

export async function extractInstagramReel(inputUrl) {
  const parsed = parseInstagramUrl(inputUrl);
  if (!parsed.valid) {
    throw new Error("Please enter a valid Instagram Reel or Post URL.");
  }

  try {
    return await extractWithPlaywright(parsed.cleanUrl, parsed.shortcode);
  } catch (playwrightError) {
    try {
      return await extractWithMetaFetch(parsed.cleanUrl, parsed.shortcode);
    } catch (fetchError) {
      const msg =
        playwrightError instanceof Error
          ? playwrightError.message
          : fetchError instanceof Error
            ? fetchError.message
            : "Failed to extract Instagram content.";
      throw new Error(msg);
    }
  }
}
