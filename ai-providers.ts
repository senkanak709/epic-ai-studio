import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

export type AiServiceKey =
  | "videoGeneration"
  | "imageGeneration"
  | "speechToText"
  | "textToSpeech"
  | "textAssistant"
  | "voiceCloning"
  | "musicGeneration"
  | "ffmpeg";

export interface ServiceStatus {
  key: AiServiceKey;
  label: string;
  configured: boolean;
  activeProvider: string | null;
  supportedProviders: string[];
  missingEnvVars: string[];
  freeTierNotice: string;
  setupHint: string;
}

export interface ApiSetupRequiredPayload {
  ok: false;
  code: "API_SETUP_REQUIRED";
  service: AiServiceKey;
  message: string;
  activeProvider: null;
  supportedProviders: string[];
  missingEnvVars: string[];
  setupHint: string;
  freeTierNotice: string;
}

export function isApiSetupRequired(
  value: unknown
): value is ApiSetupRequiredPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    (value as { code?: unknown }).code === "API_SETUP_REQUIRED"
  );
}

export function getServiceStatuses(ffmpegAvailable: boolean): ServiceStatus[] {
  const hasVideo = Boolean(
    process.env.REPLICATE_API_TOKEN ||
      process.env.FAL_KEY ||
      process.env.RUNWAY_API_KEY
  );
  const videoProvider = process.env.FAL_KEY
    ? "Fal AI Video"
    : process.env.REPLICATE_API_TOKEN
      ? "Replicate Video"
      : process.env.RUNWAY_API_KEY
        ? "Runway Gen"
        : null;

  const hasImage = Boolean(
    process.env.OPENAI_API_KEY ||
      process.env.STABILITY_API_KEY ||
      process.env.FAL_KEY
  );
  const imageProvider = process.env.OPENAI_API_KEY
    ? "OpenAI GPT-Image / DALL-E"
    : process.env.STABILITY_API_KEY
      ? "Stability AI SDXL"
      : process.env.FAL_KEY
        ? "Fal Flux"
        : null;

  const hasStt = Boolean(
    process.env.GROQ_API_KEY ||
      process.env.OPENAI_API_KEY ||
      process.env.DEEPGRAM_API_KEY
  );
  const sttProvider = process.env.GROQ_API_KEY
    ? "Groq Whisper"
    : process.env.OPENAI_API_KEY
      ? "OpenAI Whisper"
      : process.env.DEEPGRAM_API_KEY
        ? "Deepgram Nova"
        : null;

  const hasTts = Boolean(
    process.env.ELEVENLABS_API_KEY || process.env.OPENAI_API_KEY
  );
  const ttsProvider = process.env.ELEVENLABS_API_KEY
    ? "ElevenLabs Multilingual"
    : process.env.OPENAI_API_KEY
      ? "OpenAI TTS"
      : null;

  const hasText = Boolean(
    process.env.GROQ_API_KEY ||
      process.env.OPENAI_API_KEY ||
      process.env.ANTHROPIC_API_KEY
  );
  const textProvider = process.env.GROQ_API_KEY
    ? "Groq Llama"
    : process.env.OPENAI_API_KEY
      ? "OpenAI GPT"
      : process.env.ANTHROPIC_API_KEY
        ? "Anthropic Claude"
        : null;

  const hasVoiceClone = Boolean(process.env.ELEVENLABS_API_KEY);
  const hasMusic = Boolean(
    process.env.REPLICATE_API_TOKEN || process.env.STABILITY_API_KEY
  );
  const musicProvider = process.env.REPLICATE_API_TOKEN
    ? "Replicate MusicGen"
    : process.env.STABILITY_API_KEY
      ? "Stability Audio"
      : null;

  return [
    {
      key: "videoGeneration",
      label: "AI Video Generation",
      configured: hasVideo,
      activeProvider: videoProvider,
      supportedProviders: ["Fal AI (Kling / Luma)", "Replicate", "Runway"],
      missingEnvVars: ["FAL_KEY", "REPLICATE_API_TOKEN", "RUNWAY_API_KEY"],
      freeTierNotice:
        "Configure one provider key on the server. Free credits depend on your chosen provider.",
      setupHint:
        "Add FAL_KEY or REPLICATE_API_TOKEN in your server .env file to enable Text-to-Video, Image-to-Video, and Video-to-Video diffusion models.",
    },
    {
      key: "imageGeneration",
      label: "AI Image Generation",
      configured: hasImage,
      activeProvider: imageProvider,
      supportedProviders: ["OpenAI", "Stability AI", "Fal AI"],
      missingEnvVars: ["OPENAI_API_KEY", "STABILITY_API_KEY", "FAL_KEY"],
      freeTierNotice:
        "Free browser photo editing & poster design work offline; AI image generation uses your configured provider quota.",
      setupHint:
        "Add OPENAI_API_KEY, STABILITY_API_KEY, or FAL_KEY in .env to generate AI images from text prompts.",
    },
    {
      key: "speechToText",
      label: "Speech-to-Text (Lyrics & Captions)",
      configured: hasStt,
      activeProvider: sttProvider,
      supportedProviders: ["Groq Whisper (Free Tier)", "OpenAI Whisper", "Deepgram"],
      missingEnvVars: ["GROQ_API_KEY", "OPENAI_API_KEY", "DEEPGRAM_API_KEY"],
      freeTierNotice:
        "Groq Whisper provides a generous free API tier for audio & lyric transcription.",
      setupHint:
        "Add GROQ_API_KEY or OPENAI_API_KEY in .env to auto-transcribe MP3/WAV songs and video audio.",
    },
    {
      key: "textToSpeech",
      label: "AI Voiceover & TTS",
      configured: hasTts,
      activeProvider: ttsProvider,
      supportedProviders: ["ElevenLabs (Hindi/English/Odia)", "OpenAI TTS"],
      missingEnvVars: ["ELEVENLABS_API_KEY", "OPENAI_API_KEY"],
      freeTierNotice:
        "ElevenLabs includes a free monthly character tier. Browser speech preview is also available for free testing.",
      setupHint:
        "Add ELEVENLABS_API_KEY or OPENAI_API_KEY in .env for neural Hindi, English, and Odia voice synthesis.",
    },
    {
      key: "textAssistant",
      label: "AI Script & Prompt Assistant",
      configured: hasText,
      activeProvider: textProvider,
      supportedProviders: ["Groq (Free Tier)", "OpenAI", "Anthropic"],
      missingEnvVars: ["GROQ_API_KEY", "OPENAI_API_KEY", "ANTHROPIC_API_KEY"],
      freeTierNotice:
        "Enhances video prompts, writes music video scenes, and polishes scripts.",
      setupHint:
        "Add GROQ_API_KEY, OPENAI_API_KEY, or ANTHROPIC_API_KEY in .env to enable AI script & prompt assistance.",
    },
    {
      key: "voiceCloning",
      label: "Consent-Verified Voice Cloning",
      configured: hasVoiceClone,
      activeProvider: hasVoiceClone ? "ElevenLabs IVC" : null,
      supportedProviders: ["ElevenLabs"],
      missingEnvVars: ["ELEVENLABS_API_KEY"],
      freeTierNotice:
        "Requires explicit recorded consent verification before every request.",
      setupHint:
        "Add ELEVENLABS_API_KEY in .env and complete the mandatory voice-owner consent verification to enable voice cloning.",
    },
    {
      key: "musicGeneration",
      label: "AI Music Generation",
      configured: hasMusic,
      activeProvider: musicProvider,
      supportedProviders: ["Replicate MusicGen", "Stability Audio"],
      missingEnvVars: ["REPLICATE_API_TOKEN", "STABILITY_API_KEY"],
      freeTierNotice:
        "Generates custom background instrumentals when an audio model key is set.",
      setupHint:
        "Add REPLICATE_API_TOKEN or STABILITY_API_KEY in .env to enable AI background music synthesis.",
    },
    {
      key: "ffmpeg",
      label: "FFmpeg Video Processing",
      configured: ffmpegAvailable,
      activeProvider: ffmpegAvailable ? "Server FFmpeg Binary" : null,
      supportedProviders: ["FFmpeg CLI"],
      missingEnvVars: ["FFMPEG_PATH (or install ffmpeg binary)"],
      freeTierNotice:
        "Browser Canvas WebM recording works immediately; server-side MP4 transcoding requires FFmpeg installed on the host.",
      setupHint:
        "Install ffmpeg on your Linux server (`apt install ffmpeg`) or configure FFMPEG_PATH to enable server MP4 export & transcoding.",
    },
  ];
}

export async function checkFfmpegAvailable(): Promise<boolean> {
  const bin = process.env.FFMPEG_PATH || "ffmpeg";
  try {
    await execFileAsync(bin, ["-version"], { timeout: 3000 });
    return true;
  } catch {
    return false;
  }
}

export function createSetupRequiredResponse(
  serviceKey: AiServiceKey
): ApiSetupRequiredPayload {
  const statuses = getServiceStatuses(false);
  const item = statuses.find((s) => s.key === serviceKey)!;
  return {
    ok: false,
    code: "API_SETUP_REQUIRED",
    service: serviceKey,
    message: "API Setup Required",
    activeProvider: null,
    supportedProviders: item.supportedProviders,
    missingEnvVars: item.missingEnvVars,
    setupHint: item.setupHint,
    freeTierNotice: item.freeTierNotice,
  };
}

// Modular Text Assistant Adapter
export async function runTextAssistant(params: {
  prompt: string;
  task: "enhance-prompt" | "lyrics" | "storyboard" | "script";
  style?: string;
  language?: string;
}): Promise<
  | { ok: true; provider: string; output: string }
  | ApiSetupRequiredPayload
> {
  const systemPrompt =
    params.task === "lyrics"
      ? "You are a professional music video lyricist and director. Return concise, vivid timed song lyrics with [00:00 - 00:08] timestamps."
      : params.task === "storyboard"
        ? "You are an AI cinema storyboard director. Break the user idea into 4 concise timed scenes with camera angles and lighting."
        : params.task === "script"
          ? "You are a voiceover & short-form video scriptwriter. Write clean, natural narration optimized for speech."
          : "You are an expert AI video & photo prompt engineer. Return one rich, vivid, production-ready generation prompt under 75 words without preamble.";

  if (process.env.GROQ_API_KEY) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.GROQ_TEXT_MODEL || "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Style: ${params.style || "cinematic"}. Language: ${params.language || "English"}. Request: ${params.prompt}`,
          },
        ],
        max_tokens: 350,
      }),
    });
    if (!res.ok) {
      throw new Error(`Groq API returned ${res.status}`);
    }
    const data = await res.json();
    const output = data.choices?.[0]?.message?.content?.trim();
    return { ok: true, provider: "Groq Llama", output };
  }

  if (process.env.OPENAI_API_KEY) {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_TEXT_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Style: ${params.style || "cinematic"}. Language: ${params.language || "English"}. Request: ${params.prompt}`,
          },
        ],
        max_tokens: 350,
      }),
    });
    if (!res.ok) {
      throw new Error(`OpenAI API returned ${res.status}`);
    }
    const data = await res.json();
    const output = data.choices?.[0]?.message?.content?.trim();
    return { ok: true, provider: "OpenAI GPT", output };
  }

  return createSetupRequiredResponse("textAssistant");
}

// Modular Image Generation Adapter
export async function runImageGeneration(params: {
  prompt: string;
  style: string;
  aspectRatio: "1:1" | "16:9" | "9:16";
}): Promise<
  | { ok: true; provider: string; imageUrl: string; revisedPrompt?: string }
  | ApiSetupRequiredPayload
> {
  const fullPrompt = `${params.prompt}, ${params.style} style, ultra high quality studio lighting, cinematic composition, crisp detail`;

  if (process.env.OPENAI_API_KEY) {
    const size =
      params.aspectRatio === "16:9"
        ? "1536x1024"
        : params.aspectRatio === "9:16"
          ? "1024x1536"
          : "1024x1024";

    const res = await fetch("https://api.openai.com/v1/images/generations", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_IMAGE_MODEL || "gpt-image-1",
        prompt: fullPrompt,
        size,
        n: 1,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      throw new Error(`OpenAI Image API error (${res.status}): ${errText.slice(0, 180)}`);
    }
    const data = await res.json();
    const item = data.data?.[0];
    const imageUrl = item?.url
      ? item.url
      : item?.b64_json
        ? `data:image/png;base64,${item.b64_json}`
        : null;

    if (!imageUrl) {
      throw new Error("Image provider returned no image payload.");
    }

    return {
      ok: true,
      provider: "OpenAI Image",
      imageUrl,
      revisedPrompt: item?.revised_prompt,
    };
  }

  if (process.env.FAL_KEY) {
    const imageSize =
      params.aspectRatio === "16:9"
        ? "landscape_16_9"
        : params.aspectRatio === "9:16"
          ? "portrait_16_9"
          : "square_hd";

    const res = await fetch("https://fal.run/fal-ai/flux/schnell", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Key ${process.env.FAL_KEY}`,
      },
      body: JSON.stringify({
        prompt: fullPrompt,
        image_size: imageSize,
        num_images: 1,
      }),
    });

    if (!res.ok) {
      throw new Error(`Fal Image API error (${res.status})`);
    }
    const data = await res.json();
    const imageUrl = data.images?.[0]?.url;
    if (!imageUrl) {
      throw new Error("Fal returned no image URL.");
    }
    return {
      ok: true,
      provider: "Fal Flux Schnell",
      imageUrl,
    };
  }

  return createSetupRequiredResponse("imageGeneration");
}

// Modular Speech-to-Text Adapter (Whisper / Groq / Deepgram)
export async function runSpeechToText(params: {
  file: File;
  language?: string;
}): Promise<
  | {
      ok: true;
      provider: string;
      text: string;
      segments: Array<{ start: number; end: number; text: string }>;
    }
  | ApiSetupRequiredPayload
> {
  if (process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY) {
    const isGroq = Boolean(process.env.GROQ_API_KEY);
    const endpoint = isGroq
      ? "https://api.groq.com/openai/v1/audio/transcriptions"
      : "https://api.openai.com/v1/audio/transcriptions";
    const apiKey = isGroq ? process.env.GROQ_API_KEY! : process.env.OPENAI_API_KEY!;
    const model = isGroq ? "whisper-large-v3-turbo" : "whisper-1";

    const formData = new FormData();
    formData.append("file", params.file);
    formData.append("model", model);
    formData.append("response_format", "verbose_json");
    if (params.language && params.language !== "auto") {
      formData.append("language", params.language);
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: formData,
    });

    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(`Transcription API error (${res.status}): ${err.slice(0, 160)}`);
    }

    const data = await res.json();
    const segments = Array.isArray(data.segments)
      ? data.segments.map(
          (s: { start: number; end: number; text: string }) => ({
            start: Number(s.start) || 0,
            end: Number(s.end) || 4,
            text: String(s.text || "").trim(),
          })
        )
      : [{ start: 0, end: 5, text: String(data.text || "") }];

    return {
      ok: true,
      provider: isGroq ? "Groq Whisper" : "OpenAI Whisper",
      text: String(data.text || ""),
      segments,
    };
  }

  return createSetupRequiredResponse("speechToText");
}

// Modular Text-to-Speech Adapter (ElevenLabs / OpenAI)
export async function runTextToSpeech(params: {
  text: string;
  language: "en" | "hi" | "or";
  gender: "male" | "female";
  voiceStyle?: string;
}): Promise<
  | { ok: true; provider: string; audioBase64: string; mimeType: string }
  | ApiSetupRequiredPayload
> {
  if (process.env.ELEVENLABS_API_KEY) {
    // Multilingual v2 supports English, Hindi, and Odia
    const voiceId =
      params.gender === "female"
        ? process.env.ELEVENLABS_FEMALE_VOICE_ID || "21m00Tcm4TlvDq8ikWAM"
        : process.env.ELEVENLABS_MALE_VOICE_ID || "pNInz6obpgDQGcFmaJgB";

    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "xi-api-key": process.env.ELEVENLABS_API_KEY,
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text: params.text,
          model_id: "eleven_multilingual_v2",
          voice_settings: {
            stability: 0.55,
            similarity_boost: 0.78,
          },
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`ElevenLabs API returned ${res.status}`);
    }
    const arrayBuf = await res.arrayBuffer();
    return {
      ok: true,
      provider: "ElevenLabs Multilingual v2",
      audioBase64: Buffer.from(arrayBuf).toString("base64"),
      mimeType: "audio/mpeg",
    };
  }

  if (process.env.OPENAI_API_KEY) {
    const voice = params.gender === "female" ? "nova" : "onyx";
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "tts-1",
        input: params.text,
        voice,
        response_format: "mp3",
      }),
    });

    if (!res.ok) {
      throw new Error(`OpenAI TTS returned ${res.status}`);
    }
    const arrayBuf = await res.arrayBuffer();
    return {
      ok: true,
      provider: "OpenAI TTS-1",
      audioBase64: Buffer.from(arrayBuf).toString("base64"),
      mimeType: "audio/mpeg",
    };
  }

  return createSetupRequiredResponse("textToSpeech");
}

// Modular AI Video Generation Adapter (Fal / Replicate / Runway)
export async function runVideoGeneration(params: {
  mode: "text-to-video" | "image-to-video" | "video-to-video" | "music-scene";
  prompt: string;
  style: string;
  durationSeconds: number;
  aspectRatio: "9:16" | "16:9" | "1:1";
  sourceImageUrl?: string;
  sourceVideoName?: string;
  preserveSubject?: boolean;
}): Promise<
  | {
      ok: true;
      provider: string;
      videoUrl?: string;
      jobId?: string;
      status: string;
    }
  | ApiSetupRequiredPayload
> {
  if (process.env.FAL_KEY) {
    const endpoint =
      params.mode === "image-to-video" && params.sourceImageUrl
        ? "https://fal.run/fal-ai/kling-video/v1/standard/image-to-video"
        : "https://fal.run/fal-ai/kling-video/v1/standard/text-to-video";

    const body: Record<string, unknown> = {
      prompt: `${params.prompt}, ${params.style} visual style`,
      duration: String(Math.min(10, Math.max(5, params.durationSeconds))),
      aspect_ratio: params.aspectRatio,
    };
    if (params.mode === "image-to-video" && params.sourceImageUrl) {
      body.image_url = params.sourceImageUrl;
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Key ${process.env.FAL_KEY}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(`Fal Video API error (${res.status}): ${err.slice(0, 180)}`);
    }
    const data = await res.json();
    return {
      ok: true,
      provider: "Fal Kling Video",
      videoUrl: data.video?.url,
      status: data.video?.url ? "completed" : "processing",
    };
  }

  if (process.env.REPLICATE_API_TOKEN && process.env.REPLICATE_VIDEO_MODEL_VERSION) {
    const res = await fetch(
      "https://api.replicate.com/v1/predictions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${process.env.REPLICATE_API_TOKEN}`,
        },
        body: JSON.stringify({
          version: process.env.REPLICATE_VIDEO_MODEL_VERSION,
          input: {
            prompt: `${params.prompt}, ${params.style} style`,
            aspect_ratio: params.aspectRatio,
            duration: params.durationSeconds,
          },
        }),
      }
    );

    if (!res.ok) {
      throw new Error(`Replicate Video API error (${res.status})`);
    }
    const data = await res.json();
    return {
      ok: true,
      provider: "Replicate Video",
      jobId: data.id,
      videoUrl: Array.isArray(data.output) ? data.output[0] : data.output,
      status: data.status || "starting",
    };
  }

  return createSetupRequiredResponse("videoGeneration");
}
