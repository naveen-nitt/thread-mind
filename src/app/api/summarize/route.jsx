import { NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(request) {
  try {
    const { threadText } = await request.json();
    if (!threadText)
      return NextResponse.json({ error: "No text provided" }, { status: 400 });

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "user", content: `Summarize this thread concisely:\n\n${threadText}` },
      ],
      max_tokens: 150,
    });

    return NextResponse.json({
      summary: completion.choices[0].message.content,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: err.message || "OpenAI error" },
      { status: 500 }
    );
  }
}
