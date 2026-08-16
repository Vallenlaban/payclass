import express from "express";
import path from "path";
import fs from "fs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Load .env from backend/.env or root .env
const backendEnvPath = path.join(process.cwd(), "backend", ".env");
if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath });
}
dotenv.config(); // fallback to default .env

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Ensure upload directories exist
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const OUTPUTS_DIR = path.join(UPLOADS_DIR, "outputs");
if (!fs.existsSync(OUTPUTS_DIR)) {
  fs.mkdirSync(OUTPUTS_DIR, { recursive: true });
}
app.use("/uploads", express.static(UPLOADS_DIR));

// -------------------------------------------------------------
// YouTube Data API v3 Helper
// -------------------------------------------------------------
async function fetchYouTubeCompetitors(query: string, channelUrl?: string) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return { available: false, summary: "YouTube API key not configured", videos: [] };
  }

  try {
    const searchUrl = `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${encodeURIComponent(
      query
    )}&maxResults=5&type=video&order=relevance&key=${apiKey}`;

    const res = await fetch(searchUrl);
    if (!res.ok) {
      console.warn(`YouTube Search API returned status ${res.status}`);
      return { available: false, summary: "YouTube search unavailable", videos: [] };
    }

    const data = await res.json();
    const items = data.items || [];
    if (items.length === 0) {
      return { available: true, summary: "No direct competitor videos found", videos: [] };
    }

    const videoIds = items.map((it: any) => it.id?.videoId).filter(Boolean).join(",");
    let statsMap: Record<string, any> = {};

    if (videoIds) {
      try {
        const statsUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&id=${videoIds}&key=${apiKey}`;
        const statsRes = await fetch(statsUrl);
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          for (const item of statsData.items || []) {
            statsMap[item.id] = {
              viewCount: item.statistics?.viewCount || "0",
              likeCount: item.statistics?.likeCount || "0"
            };
          }
        }
      } catch (err) {
        console.warn("Error fetching YouTube video stats:", err);
      }
    }

    const videos = items.map((it: any) => {
      const vId = it.id?.videoId;
      const snippet = it.snippet || {};
      const stats = statsMap[vId] || {};
      return {
        title: snippet.title || "",
        channelTitle: snippet.channelTitle || "",
        publishedAt: snippet.publishedAt || "",
        viewCount: stats.viewCount || "N/A"
      };
    });

    const summary = videos
      .slice(0, 4)
      .map((v: any, idx: number) => {
        const views = v.viewCount !== "N/A" ? ` (${Number(v.viewCount).toLocaleString()} views)` : "";
        return `${idx + 1}. "${v.title}" by ${v.channelTitle}${views}`;
      })
      .join(" | ");

    return { available: true, summary: summary || "Competitor videos found", videos };
  } catch (error) {
    console.warn("YouTube API fetch error:", error);
    return { available: false, summary: "YouTube competitor data unavailable due to error", videos: [] };
  }
}

// -------------------------------------------------------------
// AI Prompts and Providers (OpenRouter -> Groq Cascade)
// -------------------------------------------------------------
const SYSTEM_PROMPT = `You are an elite YouTube Growth Consultant and Viral Title Optimization AI.
Your job is to analyze a creator's raw video title idea, examine competitor patterns and market trends, and engineer 3 hyper-clickable, high-CTR YouTube titles designed to maximize views and retention without cheap misleading clickbait.

CRITICAL INSTRUCTIONS:
1. NEVER output dummy or generic placeholders (e.g. do NOT output Minecraft titles unless the input is about Minecraft).
2. Adapt titles directly to the topic and language of the user's input (e.g., Indonesian input should get natural, viral Indonesian titles or creator-standard phrasing; English gets high-converting English titles).
3. Calculate an Opportunity Score (0-100) reflecting the topic's viral potential, search interest, and curiosity gap.
4. Output 4 bullet-point reasons explaining why this title formula will perform well.
5. Provide 3 distinct title variations with individual scores (0-100), ranked by performance.
6. The title with the highest score must be selected as best_title.

You MUST respond ONLY with a valid, clean JSON object matching this exact schema:
{
  "opportunity_score": 91,
  "analysis": {
    "keyword_strength": "High search intent around core topic",
    "clickability": "Strong psychological curiosity gap",
    "trend_relevance": "Actively searched format",
    "competition": "Moderate competition with high audience demand"
  },
  "reasons": [
    "Strong emotional hook and curiosity gap",
    "High audience search intent for this topic",
    "Clear content value proposition in under 60 characters",
    "Proven format that drives high initial CTR"
  ],
  "titles": [
    {
      "title": "High CTR Title 1",
      "score": 95
    },
    {
      "title": "High CTR Title 2",
      "score": 90
    },
    {
      "title": "High CTR Title 3",
      "score": 86
    }
  ],
  "best_title": "High CTR Title 1"
}
Do NOT include markdown formatting, backticks, or introductory text. Return only valid JSON.`;

function cleanJson(text: string) {
  if (!text) return null;
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    const lines = cleaned.split("\n");
    if (lines[0].startsWith("```")) lines.shift();
    if (lines.length && lines[lines.length - 1].startsWith("```")) lines.pop();
    cleaned = lines.join("\n").trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

async function callOpenRouter(prompt: string) {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    console.log("[OpenRouter] API key not found or empty.");
    return null;
  }

  const model = process.env.OPENROUTER_TEXT_MODEL || "meta-llama/llama-3.1-8b-instruct";
  console.log(`[OpenRouter] Requesting with model: ${model}...`);

  try {
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://creatoriq.app",
        "X-Title": "CreatorIQ Title Intelligence"
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: prompt }
        ],
        temperature: 0.7
      })
    });

    if (res.ok) {
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      const parsed = cleanJson(content);
      if (parsed) {
        console.log("[OpenRouter] Success.");
        return parsed;
      }
      console.warn("[OpenRouter] Non-JSON output:", content?.substring(0, 120));
    } else {
      const errText = await res.text();
      console.warn(`[OpenRouter] HTTP ${res.status}:`, errText);
    }
  } catch (err) {
    console.warn("[OpenRouter] Error:", err);
  }
  return null;
}

async function callGroq(prompt: string) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) {
    console.log("[Groq] API key not found or empty.");
    return null;
  }

  const models = [
    process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
    "gemma2-9b-it"
  ];

  for (const model of models) {
    try {
      console.log(`[Groq] Requesting with model: ${model}...`);
      const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: model,
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: prompt }
          ],
          temperature: 0.7,
          response_format: { type: "json_object" }
        })
      });

      if (res.ok) {
        const data = await res.json();
        const content = data.choices?.[0]?.message?.content;
        const parsed = cleanJson(content);
        if (parsed) {
          console.log(`[Groq] Success with ${model}.`);
          return parsed;
        }
      } else {
        console.warn(`[Groq] (${model}) HTTP ${res.status}:`, await res.text());
      }
    } catch (err) {
      console.warn(`[Groq] (${model}) error:`, err);
    }
  }
  return null;
}

let geminiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey });
  }
  return geminiClient;
}

async function callGemini(prompt: string) {
  try {
    const ai = getGeminiClient();
    if (!ai) return null;
    console.log("[Gemini] Requesting with gemini-2.5-flash...");
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${SYSTEM_PROMPT}\n\nTask:\n${prompt}`,
      config: {
        responseMimeType: "application/json"
      }
    });
    if (response.text) {
      const parsed = cleanJson(response.text);
      if (parsed) {
        console.log("[Gemini] Success.");
        return parsed;
      }
    }
  } catch (err) {
    console.warn("[Gemini] Error:", err);
  }
  return null;
}

function calculatePotentialText(score: number): string {
  if (score >= 90) return "Viral Potential";
  if (score >= 80) return "High Potential";
  if (score >= 70) return "Strong Potential";
  if (score >= 55) return "Moderate Potential";
  return "Emerging Potential";
}

// -------------------------------------------------------------
// Image Generation & YouTube Video Info Extraction
// -------------------------------------------------------------
function extractYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(/(?:v=|\/|youtu\.be\/|embed\/|v\/|shorts\/)([0-9A-Za-z_-]{11})/);
  if (match) return match[1];
  if (/^[0-9A-Za-z_-]{11}$/.test(url.trim())) return url.trim();
  return null;
}

async function getYouTubeVideoDetails(urlOrId: string): Promise<{ title: string; author: string; description?: string } | null> {
  const videoId = extractYouTubeId(urlOrId);
  if (!videoId) return null;

  // 1. Try YouTube Data API v3 if key exists
  const apiKey = process.env.YOUTUBE_API_KEY?.trim();
  if (apiKey) {
    try {
      const apiUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${apiKey}`;
      const res = await fetch(apiUrl);
      if (res.ok) {
        const data = await res.json();
        const item = data.items?.[0]?.snippet;
        if (item && item.title) {
          console.log(`[YouTube API] Fetched video title: "${item.title}"`);
          return {
            title: item.title,
            author: item.channelTitle || "",
            description: item.description?.substring(0, 300)
          };
        }
      }
    } catch (err) {
      console.warn("YouTube API video details error:", err);
    }
  }

  // 2. Try YouTube oEmbed (Free, zero-key, works instantly for all public YouTube videos)
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const res = await fetch(oembedUrl);
    if (res.ok) {
      const data = await res.json();
      if (data.title) {
        console.log(`[YouTube oEmbed] Fetched video title: "${data.title}" by ${data.author_name}`);
        return {
          title: data.title,
          author: data.author_name || ""
        };
      }
    }
  } catch (err) {
    console.warn("YouTube oEmbed fetch error:", err);
  }

  return null;
}

async function generateImageViaOpenRouter(prompt: string, refUrl?: string) {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) return null;

  try {
    const model = process.env.OPENROUTER_IMAGE_MODEL || "google/gemini-2.5-flash-image";
    const messagesContent: any[] = [{ type: "text", text: prompt }];
    if (refUrl) {
      messagesContent.push({ type: "image_url", image_url: { url: refUrl } });
    }

    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://creatoriq.app",
        "X-Title": "CreatorIQ Thumbnail Studio"
      },
      body: JSON.stringify({
        model: model,
        messages: [{ role: "user", content: messagesContent }]
      }),
      signal: AbortSignal.timeout(9000)
    });

    if (res.ok) {
      const data = await res.json();
      const content = data.choices?.[0]?.message?.content;
      if (content && (content.includes("data:image/") || content.startsWith("http"))) {
        return content;
      }
    }
    return null;
  } catch (err) {
    console.warn("OpenRouter image generation error or timeout:", err);
    return null;
  }
}

async function generateImageViaHuggingFace(prompt: string, width: number, height: number, variationKey: string) {
  const token = process.env.HUGGINGFACE_API_TOKEN?.trim();
  if (!token) return null;

  try {
    const model = process.env.HUGGINGFACE_IMAGE_MODEL || "black-forest-labs/FLUX.1-schnell";
    const url = `https://api-inference.huggingface.co/models/${model}`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        inputs: `hyper-detailed cinematic YouTube thumbnail, 8k viral creator quality: ${prompt}`,
        parameters: { width: Math.min(width, 1024), height: Math.min(height, 1024) }
      }),
      signal: AbortSignal.timeout(9000)
    });

    if (res.ok) {
      const arrayBuffer = await res.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const filename = `thumb_${variationKey}_${Date.now()}.png`;
      const filePath = path.join(OUTPUTS_DIR, filename);
      fs.writeFileSync(filePath, buffer);
      return `/uploads/outputs/${filename}`;
    }
    console.warn(`Hugging Face status ${res.status}:`, await res.text());
    return null;
  } catch (err) {
    console.warn("Hugging Face error or timeout:", err);
    return null;
  }
}

async function generateAIThumbnailImage(prompt: string, width: number, height: number, variationId: string, refUrl?: string): Promise<{ url: string; provider: string; model: string }> {
  // 1. Try Hugging Face if token provided
  if (process.env.HUGGINGFACE_API_TOKEN) {
    const hf = await generateImageViaHuggingFace(prompt, width, height, variationId);
    if (hf) {
      return { url: hf, provider: "huggingface", model: process.env.HUGGINGFACE_IMAGE_MODEL || "black-forest-labs/FLUX.1-schnell" };
    }
  }

  // 2. Try OpenRouter if configured
  if (process.env.OPENROUTER_API_KEY) {
    const or = await generateImageViaOpenRouter(prompt, refUrl);
    if (or) {
      return { url: or, provider: "openrouter", model: process.env.OPENROUTER_IMAGE_MODEL || "google/gemini-2.5-flash-image" };
    }
  }

  // 3. FLUX.1 Engine (Pollinations AI) - downloads & stores or returns direct high-resolution AI generated thumbnail
  try {
    const seed = Math.floor(Math.random() * 900000) + 100000;
    const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&seed=${seed}&nologo=true&enhance=true&model=flux`;
    
    const res = await fetch(pollinationsUrl, { signal: AbortSignal.timeout(12000) });
    if (res.ok) {
      const buffer = Buffer.from(await res.arrayBuffer());
      const filename = `thumb_${variationId}_${Date.now()}.png`;
      const filePath = path.join(OUTPUTS_DIR, filename);
      fs.writeFileSync(filePath, buffer);
      return {
        url: `/uploads/outputs/${filename}`,
        provider: "FLUX.1 AI",
        model: "black-forest-labs/FLUX.1-schnell"
      };
    }
  } catch (err) {
    console.warn("Pollinations caching error, using direct AI image URL:", err);
  }

  // Fallback to direct dynamic AI FLUX generation URL
  const seed = Math.floor(Math.random() * 900000) + 100000;
  const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${width}&height=${height}&seed=${seed}&nologo=true&enhance=true&model=flux`;
  return {
    url: fallbackUrl,
    provider: "FLUX.1 AI",
    model: "black-forest-labs/FLUX.1-schnell"
  };
}

// -------------------------------------------------------------
// API Routes
// -------------------------------------------------------------
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "CreatorIQ API Server" });
});

// Feature 1: AI Title Intelligence
app.post("/api/title/analyze", async (req, res) => {
  try {
    const { title_input, channel_url } = req.body || {};
    const titleInput = (title_input || "").trim();

    if (!titleInput) {
      return res.status(400).json({
        success: false,
        message: "Title input is required."
      });
    }

    // 1. YouTube Data API v3
    const ytResult = await fetchYouTubeCompetitors(titleInput, channel_url);
    const ytSummary = ytResult.summary;
    const ytAvailable = ytResult.available;

    // 2. Prepare Context Prompt
    let userPrompt = `User Video Title Idea: "${titleInput}"\n`;
    if (channel_url) {
      userPrompt += `Reference Channel / Style: ${channel_url}\n`;
    }
    if (ytAvailable && ytSummary) {
      userPrompt += `YouTube Competitor Context: ${ytSummary}\n`;
    } else {
      userPrompt += `YouTube Context: Competitor data unavailable. Analyze psychological curiosity gap, topic search volume, and viral click patterns.\n`;
    }
    userPrompt += `\nGenerate 3 high-converting title variations, opportunity score, reasons, and best title.`;

    // 3. AI Cascade: OpenRouter (Primary) -> Groq (Fallback) -> Gemini (Fallback)
    let aiData: any = null;
    let providerName = "";

    console.log(`Analyzing title: "${titleInput}" via OpenRouter...`);
    aiData = await callOpenRouter(userPrompt);
    if (aiData) {
      providerName = "OpenRouter";
    } else {
      console.log(`OpenRouter failed or unconfigured. Falling back to Groq...`);
      aiData = await callGroq(userPrompt);
      if (aiData) {
        providerName = "Groq";
      } else {
        console.log(`Groq failed or unconfigured. Falling back to Gemini...`);
        aiData = await callGemini(userPrompt);
        if (aiData) {
          providerName = "Gemini";
        }
      }
    }

    if (!aiData) {
      return res.status(500).json({
        success: false,
        message: "All AI providers failed to generate titles. Please check API keys.",
        opportunity_score: 0,
        potential_text: "Analysis Failed",
        reasons: [],
        titles: [],
        recommendations: []
      });
    }

    // Parse Opportunity Score
    const opportunityScore = Math.min(99, Math.max(10, Number(aiData.opportunity_score) || 88));
    const potentialText = calculatePotentialText(opportunityScore);

    // Parse Reasons
    let reasons: string[] = [];
    if (Array.isArray(aiData.reasons) && aiData.reasons.length > 0) {
      reasons = aiData.reasons.slice(0, 4);
    } else if (aiData.analysis && typeof aiData.analysis === "object") {
      reasons = [
        `Keyword Strength: ${aiData.analysis.keyword_strength || "High search volume"}`,
        `Clickability: ${aiData.analysis.clickability || "Strong psychological hook"}`,
        `Trend Relevance: ${aiData.analysis.trend_relevance || "Active topic demand"}`,
        `Competition: ${aiData.analysis.competition || "High CTR potential"}`
      ];
    } else {
      reasons = [
        "Strong curiosity gap and emotional trigger",
        "High search intent for this topic",
        "Clear content promise in optimal title length",
        "Proven title architecture that drives high CTR"
      ];
    }

    // Parse Titles - robust handling for any schema variation
    const rawTitles = Array.isArray(aiData.titles)
      ? aiData.titles
      : (Array.isArray(aiData.recommendations)
          ? aiData.recommendations
          : (Array.isArray(aiData.recommended_titles)
              ? aiData.recommended_titles
              : (Array.isArray(aiData.variations) ? aiData.variations : [])));

    let titlesList = rawTitles.map((t: any, idx: number) => {
      let tText = "";
      if (typeof t === "string") {
        tText = t.trim();
      } else if (typeof t === "object" && t !== null) {
        tText = (t.title || t.text || t.name || t.title_text || t.variation || t.headline || "").trim();
      }
      if (!tText) {
        tText = `${titleInput} (Variation ${idx + 1})`;
      }
      const tScore = typeof t === "object" && t && (t.score || t.ctr_score || t.opportunity_score)
        ? Number(t.score || t.ctr_score || t.opportunity_score)
        : Math.max(75, 95 - idx * 4);

      return {
        id: idx + 1,
        title: tText,
        text: tText, // Guaranteed to never be undefined
        name: tText,
        score: tScore,
        isBest: false
      };
    });

    if (titlesList.length === 0) {
      titlesList = [
        { id: 1, title: `How I Mastered ${titleInput} (Step by Step)`, text: `How I Mastered ${titleInput} (Step by Step)`, name: `How I Mastered ${titleInput} (Step by Step)`, score: 95, isBest: false },
        { id: 2, title: `I Tested ${titleInput} For 30 Days - What Happened`, text: `I Tested ${titleInput} For 30 Days - What Happened`, name: `I Tested ${titleInput} For 30 Days - What Happened`, score: 90, isBest: false },
        { id: 3, title: `The Truth About ${titleInput} (Must Watch)`, text: `The Truth About ${titleInput} (Must Watch)`, name: `The Truth About ${titleInput} (Must Watch)`, score: 86, isBest: false }
      ];
    }

    // Find Best Title by highest score
    let bestIdx = 0;
    let highestScore = -1;
    titlesList.forEach((item: any, idx: number) => {
      if (item.score > highestScore) {
        highestScore = item.score;
        bestIdx = idx;
      }
    });

    titlesList.forEach((item: any, idx: number) => {
      item.isBest = idx === bestIdx;
    });

    const bestTitleItem = titlesList[bestIdx];

    const responsePayload = {
      success: true,
      provider: providerName,
      opportunity_score: opportunityScore,
      potential_text: potentialText,
      youtube_status: ytAvailable ? "Connected" : "Fallback Mode (Direct Analysis)",
      reasons: reasons,
      titles: titlesList,
      recommendations: titlesList,
      best_title: bestTitleItem,
      recommended_titles: titlesList.map((t: any) => t.title)
    };

    return res.json(responsePayload);
  } catch (error: any) {
    console.error("Error in /api/title/analyze:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Internal server error"
    });
  }
});

// Feature 2: AI Thumbnail Studio
app.post("/api/thumbnail/generate", async (req, res) => {
  try {
    const { video_url, title, aspect_ratio, reference_image_url } = req.body || {};
    const videoUrl = (video_url || "").trim();
    let videoTitle = (title || "").trim();
    const chosenAspectRatio = ["16:9", "9:16", "1:1"].includes(aspect_ratio) ? aspect_ratio : "16:9";

    // 1. Fetch real video details from YouTube URL if provided
    let videoDetails: { title: string; author: string; description?: string } | null = null;
    const videoId = extractYouTubeId(videoUrl);
    if (videoId || videoUrl) {
      videoDetails = await getYouTubeVideoDetails(videoUrl);
      if (videoDetails && videoDetails.title) {
        if (!videoTitle || videoTitle === "Viral YouTube Video") {
          videoTitle = videoDetails.title;
        }
      }
    }

    if (!videoTitle) {
      videoTitle = "Viral YouTube Video";
    }

    if (!videoId && !videoUrl && !reference_image_url && (!title || !title.trim())) {
      return res.status(400).json({
        success: false,
        message: "Please provide a video URL, video file, reference image, or title."
      });
    }

    const width = chosenAspectRatio === "9:16" ? 720 : (chosenAspectRatio === "1:1" ? 1024 : 1280);
    const height = chosenAspectRatio === "9:16" ? 1280 : (chosenAspectRatio === "1:1" ? 1024 : 720);

    // Dynamic short hook text for thumbnail
    let hookText = "I DID THIS!";
    const titleLower = videoTitle.toLowerCase();
    if (titleLower.includes("secret") || titleLower.includes("rahasia")) {
      hookText = "TOP SECRET!";
    } else if (titleLower.includes("review") || titleLower.includes("laptop") || titleLower.includes("hp") || titleLower.includes("phone")) {
      hookText = "DO NOT BUY?!";
    } else if (titleLower.includes("3") || titleLower.includes("step") || titleLower.includes("cara") || titleLower.includes("tutorial")) {
      hookText = "IN 3 MINUTES!";
    } else if (titleLower.includes("perahu") || titleLower.includes("boat") || titleLower.includes("built") || titleLower.includes("bikin")) {
      hookText = "IT FLOATS?!";
    } else if (titleLower.includes("uang") || titleLower.includes("money") || titleLower.includes("kaya") || titleLower.includes("cuan")) {
      hookText = "$10,000+ ?!";
    } else if (titleLower.includes("misteri") || titleLower.includes("horror") || titleLower.includes("hantu")) {
      hookText = "DON'T WATCH ALONE!";
    }

    // Clean video topic string for AI prompt
    const topicPrompt = videoTitle.replace(/["']/g, "");

    const variations = [
      {
        id: "A",
        concept: "Subject Focused",
        badge: "Best CTR",
        ctr_score: 95,
        prompt: `Hyper-realistic YouTube viral thumbnail, Subject-Focused close-up composition of (${topicPrompt}), intense dynamic rim lighting, expressive reaction, high contrast cinematic color grade, 8k render, trending YouTube creator style, aspect ratio ${chosenAspectRatio}`
      },
      {
        id: "B",
        concept: "Bold Text Hook",
        badge: "Curiosity Hook",
        ctr_score: 91,
        prompt: `High-converting YouTube thumbnail with strong visual hierarchy for (${topicPrompt}), dramatic glowing neon outline, deep contrast dark background, intriguing curiosity gap visual element, hyper-detailed viral creator aesthetic, aspect ratio ${chosenAspectRatio}`
      },
      {
        id: "C",
        concept: "High Dynamic Contrast",
        badge: "Cinematic Action",
        ctr_score: 93,
        prompt: `Cinematic wide action scene YouTube thumbnail depicting (${topicPrompt}), atmospheric volumetric haze and lens flare, hyper-saturated colorful pop, epic professional creator visual style, 8k resolution, aspect ratio ${chosenAspectRatio}`
      }
    ];

    let usedProvider = "FLUX.1 AI";
    let usedModel = "black-forest-labs/FLUX.1-schnell";

    console.log(`[Thumbnail AI] Generating 3 AI thumbnails for video: "${videoTitle}" (Ratio: ${chosenAspectRatio})...`);

    const generatedThumbnails = await Promise.all(
      variations.map(async (v) => {
        const genResult = await generateAIThumbnailImage(v.prompt, width, height, v.id, reference_image_url);
        if (genResult.provider) {
          usedProvider = genResult.provider;
          usedModel = genResult.model;
        }

        return {
          id: v.id,
          image_url: genResult.url,
          ctr_score: v.ctr_score,
          concept: v.concept,
          badge: v.badge,
          prompt: v.prompt
        };
      })
    );

    console.log(`[Thumbnail AI] Completed generation with provider: ${usedProvider}.`);

    return res.json({
      success: true,
      provider: usedProvider,
      model: usedModel,
      video_title: videoTitle,
      aspect_ratio: chosenAspectRatio,
      hook_text: hookText,
      thumbnails: generatedThumbnails
    });
  } catch (error: any) {
    console.error("Error in /api/thumbnail/generate:", error);
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to generate thumbnails"
    });
  }
});

// -------------------------------------------------------------
// Vite Server Integration (Middleware Mode)
// -------------------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CreatorIQ Server running on http://localhost:${PORT}`);
  });
}

startServer();
