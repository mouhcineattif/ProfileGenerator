import { NextRequest, NextResponse } from "next/server";
import { fal } from "@fal-ai/client";

fal.config({
  credentials: process.env.FAL_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { imageUrl, style, background, gender } = body;

    if (!imageUrl) {
      return NextResponse.json({ error: "Image URL is required" }, { status: 400 });
    }

    // Build the prompt based on user's selections
    const backgroundDescriptions: Record<string, string> = {
      office: "clean modern office background, blurred bokeh",
      gradient: "smooth professional gradient background, light gray to white",
      outdoor: "soft outdoor natural environment, blurred greenery",
      studio: "professional photography studio backdrop, pure white or light gray",
      dark: "dark elegant background, charcoal or deep navy",
    };

    const styleDescriptions: Record<string, string> = {
      corporate: "wearing professional business attire, formal suit and tie or blazer",
      business_casual: "wearing smart business casual attire, neat collared shirt or blouse",
      creative: "wearing modern smart casual attire, stylish yet professional",
      medical: "wearing professional medical attire, white coat",
      academic: "wearing smart professional attire suitable for academia",
    };

    const bgDesc = backgroundDescriptions[background] || backgroundDescriptions.studio;
    const styleDesc = styleDescriptions[style] || styleDescriptions.corporate;
    const genderHint = gender === "female" ? "woman" : gender === "male" ? "man" : "person";

    const prompt = `A professional headshot portrait of a ${genderHint}, ${styleDesc}, ${bgDesc}, sharp focus on face, professional studio lighting, high quality photograph, LinkedIn profile picture, clean and polished look, neutral confident expression, shoulders visible, upper body shot`;

    const result = await fal.subscribe("fal-ai/flux/dev/image-to-image", {
      input: {
        image_url: imageUrl,
        prompt: prompt,
        strength: 0.65,
        num_inference_steps: 28,
        num_images: 1,
        enable_safety_checker: true,
      },
    });

    const data = result.data as { images: Array<{ url: string }> };

    if (!data?.images?.[0]?.url) {
      return NextResponse.json({ error: "No image generated" }, { status: 500 });
    }

    return NextResponse.json({ imageUrl: data.images[0].url });
  } catch (error) {
    console.error("Generation error:", error);
    const message = error instanceof Error ? error.message : "Generation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
