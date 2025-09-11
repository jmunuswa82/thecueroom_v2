import OpenAI from "openai";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);

export const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
});

export async function generateMeme(prompt: string): Promise<string> {
  try {
    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: `Create an underground techno/house music meme: ${prompt}. Dark aesthetic, underground electronic music culture, no mainstream elements.`,
      n: 1,
      size: "1024x1024",
      quality: "standard",
    });

    const imageUrl = response.data[0]?.url;
    if (!imageUrl) {
      throw new Error("Failed to generate image");
    }

    return imageUrl;
  } catch (error) {
    console.error("Failed to generate meme:", error);
    throw new Error("Meme generation failed");
  }
}

export async function moderateContent(text: string): Promise<{ flagged: boolean; reason?: string }> {
  try {
    const response = await openai.moderations.create({
      input: text,
    });

    const result = response.results[0];
    if (result.flagged) {
      const categories = Object.entries(result.categories)
        .filter(([, flagged]) => flagged)
        .map(([category]) => category);
      
      return {
        flagged: true,
        reason: `Flagged for: ${categories.join(", ")}`,
      };
    }

    return { flagged: false };
  } catch (error) {
    console.error("Content moderation failed:", error);
    // Fail open - don't block content if moderation fails
    return { flagged: false };
  }
}
