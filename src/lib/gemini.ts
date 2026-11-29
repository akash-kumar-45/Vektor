import { GoogleGenAI } from "@google/genai";

const API_KEYS = [
  process.env.GEMINI_API_KEY,
  process.env.GEMINI_API_KEY_2,
  process.env.GEMINI_API_KEY_3,
].filter((k): k is string => Boolean(k && k.trim()));

if (API_KEYS.length === 0) {
  throw new Error("Missing GEMINI_API_KEY in .env.local");
}

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

export async function generateJSON<T>(prompt: string): Promise<T> {
  let lastError: unknown;

  for (let i = 0; i < API_KEYS.length; i++) {
    const ai = new GoogleGenAI({ apiKey: API_KEYS[i] });

    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            temperature: 0.4,
          },
        });

        const text = response.text;
        if (!text) {
          throw new Error(`Model ${model} returned an empty response.`);
        }

        return JSON.parse(text) as T;
      } catch (err) {
        console.warn(`Key #${i + 1} / ${model} failed, trying next...`);
        lastError = err;
      }
    }
  }

  throw lastError || new Error("All Gemini keys and models are currently unavailable.");
}

export async function generateText(prompt: string, temperature = 0.6): Promise<string> {
  let lastError: unknown;

  for (let i = 0; i < API_KEYS.length; i++) {
    const ai = new GoogleGenAI({ apiKey: API_KEYS[i] });

    for (const model of MODELS) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: { temperature },
        });

        if (response.text) return response.text;
      } catch (err) {
        console.warn(`Key #${i + 1} / ${model} failed, trying next...`);
        lastError = err;
      }
    }
  }

  throw lastError || new Error("All Gemini keys and models are currently unavailable.");
}