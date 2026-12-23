jest.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: jest.fn(), push: jest.fn() }),
}));
jest.mock("next-auth/react", () => ({ signIn: jest.fn() }));

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ConfirmDialog } from "@/features/admin/ui/ConfirmDialog";
import {
  FieldError,
  RequiredMark,
  SelectWithChevron,
} from "@/features/admin/ui/FormField";
import { SkipLink } from "@/features/ui/SkipLink";
import LoginForm from "@/features/auth/ui/LoginForm";
import ReviewQueue from "@/../app/admin/(protected)/review/review-queue";

describe("Phase 15G admin workflow accessibility", () => {
  it("dialog is a native dialog with a labelled required reason field", () => {
    const markup = renderToStaticMarkup(
      createElement(ConfirmDialog, {
        title: "رفض الفعالية",
        description: "هل تريد رفض الفعالية؟",
        confirmLabel: "رفض",
        tone: "danger",
        reason: { label: "سبب الرفض", required: true },
        onConfirm: () => {},
        onClose: () => {},
      }),
    );
    expect(markup).toContain("<dialog");
    expect(markup).toContain("aria-labelledby=");
    expect(markup).toContain("سبب الرفض");
    expect(markup).toContain('aria-required="true"');
    expect(markup).toContain("(مطلوب)");
    expect(markup).toContain("إلغاء");
  });

  it("select chevron is decorative and pointer-events-none", () => {
    const markup = renderToStaticMarkup(
      <SelectWithChevron id="categoryId" className="appearance-none pe-8">
        <option value="">اختر الفئة</option>
      </SelectWithChevron>,
    );
    expect(markup).toContain("pointer-events-none");
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).toContain("<svg");
  });

  it("field error and required mark are announced", () => {
    const markup = renderToStaticMarkup(
      createElement(
        "div",
        null,
        createElement(RequiredMark),
        createElement(FieldError, { id: "title-error", message: "مطلوب" }),
      ),
    );
    expect(markup).toContain('id="title-error"');
    expect(markup).toContain('role="alert"');
    expect(markup).toContain("(مطلوب)");
  });

  it("skip link targets the main content", () => {
    const markup = renderToStaticMarkup(createElement(SkipLink));
    expect(markup).toContain('href="#main-content"');
    expect(markup).toContain("تخطَّ إلى المحتوى الرئيسي");
  });

  it("login submit is attemptable when empty and fields carry autocomplete", () => {
    const markup = renderToStaticMarkup(createElement(LoginForm));
    expect(markup).toContain('autoComplete="email"');
    expect(markup).toContain('autoComplete="current-password"');
    expect(markup).toContain('dir="ltr"');
    expect(markup).not.toContain("<h1");
    const submit = markup.match(/<button type="submit"[^>]*>/);
    expect(submit?.[0]).not.toMatch(/\sdisabled(=|\s|>)/);
  });

  it("review queue links to preview with per-event names and a caption", () => {
    const markup = renderToStaticMarkup(
      createElement(ReviewQueue, {
        totalCount: 1,
        events: [
          {
            id: "event-1",
            title: "ورشة الذكاء الاصطناعي",
            submittedAt: null,
            faculty: { name: "كلية العلوم" },
            category: { name: "تعليمي" },
          },
        ],
      }),
    );
    expect(markup).toContain('href="/admin/events/event-1/preview"');
    expect(markup).toContain('aria-label="معاينة الفعالية ورشة الذكاء الاصطناعي"');
    expect(markup).toContain('aria-label="اعتماد الفعالية ورشة الذكاء الاصطناعي"');
    expect(markup).toContain('aria-label="رفض الفعالية ورشة الذكاء الاصطناعي"');
    expect(markup).toContain("<caption");
    expect(markup).toContain('scope="col"');
  });
});
