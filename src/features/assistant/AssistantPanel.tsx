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
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    logRef.current?.scrollTo({
      top: logRef.current.scrollHeight,
      behavior: reduceMotion ? "auto" : "smooth",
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
    <main dir="rtl" className="bg-surface-page py-section">
      <div className="mx-auto min-w-0 max-w-5xl page-gutter">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-headline-lg font-bold text-on-surface text-balance">
              مساعد Community
            </h1>
            <p className="mt-2 text-text-secondary">
              مساعد تجريبي يعتمد على ردود معدة مسبقًا.
            </p>
          </div>
        </div>
        <div className="grid min-w-0 grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <section className="flex min-w-0 flex-col rounded-2xl border border-border-default bg-surface-card p-4">
            <div className="mb-4 rounded-lg bg-brand-deep-teal p-5 text-on-primary">
              <h2 className="text-headline-sm font-bold text-on-primary text-balance">
                أهلًا بك! كيف يمكنني مساعدتك؟
              </h2>
              <p className="mt-2 text-sm leading-7 text-on-primary/90">
                اسأل عن الكليات أو الفعاليات أو طريقة استخدام المنصة، وسأرشدك
                إلى القسم المناسب.
              </p>
            </div>
            <div
              ref={logRef}
              className="h-[14rem] max-h-[50dvh] space-y-3 overflow-y-auto p-2 sm:h-[20rem] sm:max-h-[28rem]"
              role="log"
              aria-label="سجل المحادثة"
            >
              {messages.map((message, index) => (
                <div
                  key={`${message.who}-${index}`}
                  className={`max-w-[90%] whitespace-pre-wrap break-words rounded-xl px-4 py-3 text-sm leading-7 ${message.who === "user" ? "ms-auto bg-primary-container text-on-primary" : "me-auto bg-surface-subtle text-on-surface"}`}
                >
                  <span className="sr-only">
                    {message.who === "user" ? "أنت: " : "المساعد: "}
                  </span>
                  {message.text}
                </div>
              ))}
            </div>
            <p role="status" aria-live="polite" className="sr-only">
              {messages.length > 1
                ? `المساعد: ${messages[messages.length - 1].who === "bot" ? messages[messages.length - 1].text : ""}`
                : ""}
            </p>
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
                className="h-11 min-w-0 flex-1 rounded-lg border border-border-default bg-surface-page px-3 text-base focus:border-primary"
              />
              <button
                type="submit"
                className="min-h-11 shrink-0 rounded-lg bg-primary-container px-4 font-semibold text-on-primary sm:px-5"
              >
                إرسال
              </button>
            </form>
          </section>
          <aside className="h-full min-w-0 rounded-2xl border border-border-default bg-surface-card p-4">
            <h2 className="font-bold text-on-surface text-balance">أسئلة سريعة</h2>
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
                  className="min-h-11 w-full whitespace-normal rounded-lg border border-border-default px-3 py-2 text-start text-sm leading-6 text-on-surface transition hover:border-primary"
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
