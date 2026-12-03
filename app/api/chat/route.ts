import { ChatGroq } from "@langchain/groq";
import {
  HumanMessage,
  AIMessage,
  SystemMessage,
} from "@langchain/core/messages";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing in .env.local" },
        { status: 500 }
      );
    }

    const body = await req.json();
    const messages = body.messages;

    if (!Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid messages format" },
        { status: 400 }
      );
    }

    const model = new ChatGroq({
      apiKey: apiKey,
      model: "openai/gpt-oss-120b",
      temperature: 0.7,
    });

    const chatHistory = [
      new SystemMessage(
        "You are a friendly AI assistant. Answer clearly and simply."
      ),

      ...messages.map(
        (msg: { role: string; content: string }) => {
          if (msg.role === "user") {
            return new HumanMessage(msg.content);
          }

          return new AIMessage(msg.content);
        }
      ),
    ];

    const response = await model.invoke(chatHistory);

    const reply =
      typeof response.content === "string"
        ? response.content
        : JSON.stringify(response.content);

    return NextResponse.json({ reply });

  } catch (error) {
    console.error("Chat API Error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong",
      },
      { status: 500 }
    );
  }
}