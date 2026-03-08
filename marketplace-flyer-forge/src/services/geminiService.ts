import { GoogleGenAI } from "@google/genai";
import { FlyerConfig } from "../types";

const STYLES = [
  "Minimalist and modern",
  "Bold and high-contrast",
  "Professional and clean",
  "Vibrant and energetic",
  "Retro and vintage",
  "Sleek and premium",
  "Industrial and rugged",
  "Soft and elegant",
];

const BACKGROUNDS = [
  "clean white studio background",
  "soft grey gradient",
  "blurred home interior",
  "natural outdoor lighting",
  "abstract geometric patterns",
  "solid pastel color",
  "dark textured surface",
  "bright sunny setting",
];

const LAYOUTS = [
  "centered product with price in a large badge",
  "product on the left, details on the right",
  "large price at the top, product below",
  "diagonal split layout",
  "minimalist border with text at the bottom",
  "bold headline with product overlay",
];

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function generateFlyers(
  config: FlyerConfig,
  onProgress?: (current: number, total: number) => void
): Promise<{ imageUrl: string; prompt: string }[]> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const results: { imageUrl: string; prompt: string }[] = [];

  for (let i = 0; i < config.count; i++) {
    if (onProgress) onProgress(i + 1, config.count);

    const style = STYLES[Math.floor(Math.random() * STYLES.length)];
    const background = BACKGROUNDS[Math.floor(Math.random() * BACKGROUNDS.length)];
    const layout = LAYOUTS[Math.floor(Math.random() * LAYOUTS.length)];

    const prompt = `A professional sales flyer for ${config.productName}. 
    Price: ${config.price}. 
    Description: ${config.description}. 
    Style: ${style}. 
    Background: ${background}. 
    Layout: ${layout}. 
    Ensure the text "${config.productName}" and "${config.price}" are clearly visible and legible. 
    Make it look like a high-quality advertisement for Facebook Marketplace. 
    Variation #${i + 1} - unique composition.`;

    let attempts = 0;
    const maxRetries = 3;
    let success = false;

    while (attempts <= maxRetries && !success) {
      try {
        // Add a larger base delay between requests to avoid hitting rate limits
        if (i > 0 && attempts === 0) await delay(5000);

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash-image",
          contents: {
            parts: [{ text: prompt }],
          },
          config: {
            imageConfig: {
              aspectRatio: "1:1",
            },
          },
        });

        let imageUrl = "";
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            imageUrl = `data:image/png;base64,${part.inlineData.data}`;
            break;
          }
        }

        if (imageUrl) {
          results.push({ imageUrl, prompt });
          success = true;
        }
      } catch (error: any) {
        const isRateLimit = error?.message?.includes("429") || error?.status === 429;
        
        if (isRateLimit && attempts < maxRetries) {
          attempts++;
          // Exponential backoff: 2s, 4s, 8s...
          const waitTime = Math.pow(2, attempts) * 1000;
          console.warn(`Rate limit hit. Retrying in ${waitTime}ms... (Attempt ${attempts}/${maxRetries})`);
          await delay(waitTime);
        } else {
          console.error("Error generating flyer:", error);
          break; // Stop retrying for this flyer if it's not a rate limit or we're out of retries
        }
      }
    }
  }

  return results;
}
