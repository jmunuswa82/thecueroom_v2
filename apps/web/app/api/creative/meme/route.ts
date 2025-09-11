import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { validateEnv } from "@thecueroom/config/env";

const env = validateEnv(process.env);

const openai = new OpenAI({
  apiKey: env.OPENAI_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
    const response = await openai.images.generate({
      model: "dall-e-3",
      prompt: `Create an underground techno/house music meme based on: ${prompt}. Style should be dark, edgy, and relatable to the underground electronic music scene. No mainstream references.`,
      n: 1,
      size: "1024x1024",
      quality: "standard",
    });

    const imageUrl = response.data[0]?.url;

    if (!imageUrl) {
      throw new Error("Failed to generate image");
    }

    return NextResponse.json({ imageUrl });
  } catch (error) {
    console.error("Failed to generate meme:", error);
    return NextResponse.json(
      { error: "Failed to generate meme" },
      { status: 500 }
    );
  }
}
