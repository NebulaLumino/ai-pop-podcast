import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { interests, niche, frequency } = await req.json();

    if (!interests || !niche) {
      return NextResponse.json(
        { error: "Interests and pop culture niche are required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    const openai = new OpenAI({
      apiKey,
      baseURL: "https://api.deepseek.com/v1",
    });

    const systemPrompt =
      "You are an expert podcast producer and content strategist. Generate detailed podcast episode ideas based on the user's inputs. Include: 3-5 Episode Titles & Hooks, For each episode: Segment Breakdown (intro, main topic, guest segment, outro), Talking Points per segment, Guest Suggestions (realistic, diverse), Trivia/Fun Facts, Listener Engagement prompts (Q&A, polls), and Show Notes Template. Use markdown formatting.";

    const userPrompt =
      `Host Interests: ${interests}\n` +
      `Pop Culture Niche: ${niche}\n` +
      `Posting Frequency: ${frequency || "Weekly"}\n\n` +
      `Generate podcast episode ideas with talking points, guest suggestions, and segment outlines.`;

    const completion = await openai.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      max_tokens: 2500,
      temperature: 0.9,
    });

    const output = completion.choices[0]?.message?.content || "";

    return NextResponse.json({ output });
  } catch (error: unknown) {
    console.error("Generate error:", error);
    const message =
      error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
