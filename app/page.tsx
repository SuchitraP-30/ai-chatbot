"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendMessage() {
    const question = input.trim();

    if (!question || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user" as const, content: question },
    ];

    setMessages(updatedMessages);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: updatedMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "API request failed");
      }

      if (typeof data.reply !== "string") {
        throw new Error("Invalid AI response");
      }

      setMessages([
        ...updatedMessages,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto flex h-[90vh] max-w-3xl flex-col rounded-xl bg-white shadow-lg">

        <header className="bg-blue-600 p-5 text-center text-white">
          <h1 className="text-2xl font-bold">
            AI Chatbot
          </h1>
          <p className="text-sm">
            Powered by LangChain and Groq
          </p>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">

          {messages.length === 0 && (
            <p className="mt-20 text-center text-gray-500">
              Hello! How can I help you today?
            </p>
          )}

          {messages.map((message, index) => (
            <div
              key={index}
              className={`max-w-[85%] rounded-xl p-3 ${
                message.role === "user"
                  ? "ml-auto bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-900"
              }`}
            >
              <ReactMarkdown>
                {message.content}
              </ReactMarkdown>
            </div>
          ))}

          {loading && (
            <p className="text-gray-500">
              AI is thinking...
            </p>
          )}

          {error && (
            <p className="rounded-lg bg-red-100 p-3 text-red-700">
              {error}
            </p>
          )}

        </div>

        <div className="flex gap-2 border-t p-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
            placeholder="Type your message..."
            className="min-w-0 flex-1 rounded-lg border p-3 text-black"
          />

          <button
            onClick={sendMessage}
            disabled={loading || !input.trim()}
            className="rounded-lg bg-blue-600 px-5 text-white disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send"}
          </button>
        </div>

      </div>
    </main>
  );
}