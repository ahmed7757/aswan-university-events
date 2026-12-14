"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import {
  assistantQuickQuestions,
  assistantReplies,
  assistantWelcome,
  matchAssistantReply,
  replyForQuickQuestion,
} from "./assistant-data";

type Message = { text: string; who: "bot" | "user" };

export default function AssistantPanel() {
  const [messages, setMessages] = useState<Message[]>([
    { text: assistantWelcome, who: "bot" },
  ]);
  const [input, setInput] = useState("");
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logRef.current?.scrollTo({
      top: logRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  function send(text: string) {
    const clean = text.trim();
    if (!clean) return;
    setMessages((current) => [
      ...current,
      { text: clean, who: "user" },
      {
        text: matchAssistantReply(clean) || assistantReplies.fallback,
        who: "bot",
      },
    ]);
    setInput("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    send(input);
  }

  return (
    <main dir="rtl" className="min-h-screen bg-surface-page py-10">
      <div className="mx-auto min-w-0 max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold text-on-surface">
              مساعد Community
            </h1>
            <p className="mt-2 text-text-secondary">
              مساعد تجريبي يعتمد على ردود معدة مسبقًا.
            </p>
          </div>
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <section className="min-w-0 rounded-2xl border border-border-default bg-surface-card p-4 shadow-sm">
            <div className="mb-4 rounded-xl bg-brand-deep-teal p-5 text-on-primary">
              <h2 className="text-xl font-bold text-on-primary">
                أهلًا بك! كيف يمكنني مساعدتك؟
              </h2>
              <p className="mt-2 text-sm leading-7 text-on-primary/90">
                اسأل عن الكليات أو الفعاليات أو طريقة استخدام المنصة، وسأرشدك
                إلى القسم المناسب.
              </p>
            </div>
            <div
              ref={logRef}
              className="h-[20rem] max-h-[28rem] space-y-3 overflow-y-auto p-2"
              aria-live="polite"
              aria-label="سجل المحادثة"
            >
              {messages.map((message, index) => (
                <div
                  key={`${message.who}-${index}`}
                  className={`max-w-[90%] whitespace-pre-wrap break-words rounded-xl px-4 py-3 text-sm leading-7 ${message.who === "user" ? "mr-auto bg-primary-container text-on-primary" : "ml-auto bg-surface-subtle text-on-surface"}`}
                >
                  {message.text}
                </div>
              ))}
            </div>
            <form onSubmit={submit} className="mt-4 flex min-w-0 gap-2">
              <label htmlFor="assistant-input" className="sr-only">
                اكتب سؤالك
              </label>
              <input
                id="assistant-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="اكتب سؤالك هنا..."
                autoComplete="off"
                className="h-11 min-w-0 flex-1 rounded-lg border border-border-default bg-surface-page px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-primary-container px-4 font-semibold text-on-primary focus:outline-none focus:ring-2 focus:ring-primary sm:px-5"
              >
                إرسال
              </button>
            </form>
          </section>
          <aside className="min-w-0 rounded-2xl border border-border-default bg-surface-card p-4">
            <h2 className="font-bold text-on-surface">أسئلة سريعة</h2>
            <p className="mt-1 text-xs text-text-secondary">
              اختر سؤالًا لبدء المحادثة
            </p>
            <div className="mt-4 space-y-2">
              {assistantQuickQuestions.map((question) => (
                <button
                  key={question.key}
                  type="button"
                  onClick={() => {
                    setMessages((current) => [
                      ...current,
                      { text: question.label, who: "user" },
                      { text: replyForQuickQuestion(question.key), who: "bot" },
                    ]);
                  }}
                  className="w-full whitespace-normal rounded-lg border border-border-default px-3 py-2 text-right text-sm leading-6 text-on-surface transition hover:border-primary focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {question.label}
                </button>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
