jest.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: jest.fn(), push: jest.fn() }),
}));

import { renderToStaticMarkup } from "react-dom/server";
import { CalendarDays } from "lucide-react";
import { Button, ButtonLink, buttonClassName } from "@/features/ui/Button";
import { Input, Select, Textarea } from "@/features/ui/Input";
import { Card } from "@/features/ui/Card";
import { EmptyState, ErrorState } from "@/features/ui/EmptyState";
import { EventCard } from "@/features/events/ui/EventCard";
import { EventDetail } from "@/features/events/ui/EventDetail";
import { EventForm } from "@/features/admin/ui/EventForm";
import {
  AssistantSkeleton,
  DataTableSkeleton,
  EventFormSkeleton,
  EventPreviewSkeleton,
  HomePageSkeleton,
} from "@/features/loading/ui/skeletons";

const event = {
  id: "e1",
  slug: "workshop",
  title: "ورشة الذكاء الاصطناعي",
  summary: "ملخص الورشة",
  description: "وصف كامل للورشة",
  coverImageUrl: "https://example.com/cover.jpg",
  startAt: new Date("2027-01-10T10:00:00Z"),
  endAt: new Date("2027-01-10T12:00:00Z"),
  format: "IN_PERSON",
  venue: "القاعة الكبرى",
  onlineUrl: null,
  organizer: "كلية العلوم",
  beneficiaries: 120,
  registrationUrl: "https://example.com/register/a/very/long/path",
  faculty: { name: "كلية العلوم", slug: "science" },
  category: { name: "ندوة" },
  field: { name: "ثقافي" },
};

describe("Phase 15H design-system unification", () => {
  it("button variants share radius, height and disabled treatment", () => {
    for (const variant of ["primary", "secondary", "ghost", "danger"] as const) {
      const classes = buttonClassName({ variant });
      expect(classes).toContain("rounded-lg");
      expect(classes).toContain("min-h-11");
      expect(classes).toContain("disabled:opacity-50");
    }
    expect(buttonClassName()).toContain("bg-primary-container");
    const markup = renderToStaticMarkup(
      <>
        <Button type="submit">حفظ</Button>
        <ButtonLink href="/events">كل الفعاليات</ButtonLink>
      </>,
    );
    expect(markup).toContain('href="/events"');
    expect(markup).toContain("حفظ");
  });

  it("input, textarea and select share the control shape; select draws a chevron", () => {
    const markup = renderToStaticMarkup(
      <>
        <Input id="title" invalid />
        <Textarea id="summary" />
        <Select id="categoryId">
          <option value="">اختر الفئة</option>
        </Select>
      </>,
    );
    expect(markup).toContain("h-11");
    expect(markup).toContain("border-error");
    expect(markup).toContain("appearance-none");
    expect(markup).toContain("pointer-events-none");
    expect(markup).toContain('aria-hidden="true"');
  });

  it("card radius rule: cards rounded-xl, panels rounded-2xl", () => {
    expect(renderToStaticMarkup(<Card />)).toContain("rounded-xl");
    expect(renderToStaticMarkup(<Card panel />)).toContain("rounded-2xl");
  });

  it("event card props cover home, listing and related surfaces", () => {
    const home = renderToStaticMarkup(<EventCard event={event} showDetailsLink />);
    expect(home).toContain("عرض التفاصيل");
    expect(home).toContain("aspect-video");
    expect(home).toContain("mt-auto");
    expect(home).not.toContain("ملخص الورشة");

    const listing = renderToStaticMarkup(
      <EventCard event={event} showSummary headingLevel={2} />,
    );
    expect(listing).toContain("ملخص الورشة");
    expect(listing).toContain("<h2");

    const related = renderToStaticMarkup(
      <EventCard event={event} showDate={false} compact />,
    );
    expect(related).toContain("p-4");
    expect(related).toContain("كلية العلوم");
  });

  it("event detail is the shared public article: title inside, full meta, no scrim date", () => {
    const markup = renderToStaticMarkup(
      <EventDetail event={event} facultyHref="/events?faculty=science" />,
    );
    expect(markup).toContain("<article");
    expect(markup).toContain("<h1");
    expect(markup).toContain("ورشة الذكاء الاصطناعي");
    expect(markup).toContain("القاعة الكبرى");
    expect(markup).toContain("المستفيدون");
    expect(markup).toContain("120");
    expect(markup).toContain("التسجيل في الفعالية");
    expect(markup).not.toContain("bg-scrim");
    expect(markup).not.toContain("prose-ar");
    expect(markup).not.toContain("text-tertiary-fixed-dim");
  });

  it("empty and error states share padding; error announces as alert", () => {
    const empty = renderToStaticMarkup(
      <EmptyState icon={CalendarDays} title="لا توجد فعاليات" message="جرّب تغيير الفلاتر." />,
    );
    expect(empty).toContain("p-12");
    expect(empty).toContain("لا توجد فعاليات");
    const error = renderToStaticMarkup(
      <ErrorState message="تعذر التحميل." action={<ButtonLink href="/events">المحاولة مرة أخرى</ButtonLink>} />,
    );
    expect(error).toContain('role="alert"');
    expect(error).toContain("min-h-11");
  });

  it("event form config: create uploads cover, edit is read-only with its labels", () => {
    const categories = [{ id: "c1", name: "ندوة", slug: "seminar" }];
    const fields = [{ id: "field-a", name: "ثقافي", slug: "cultural" }];
    const faculty = { id: "f1", name: "كلية العلوم", slug: "science" };
    const create = renderToStaticMarkup(
      <EventForm mode="create" faculty={faculty} categories={categories} fields={fields} />,
    );
    expect(create).toContain("إنشاء فعالية جديدة");
    expect(create).toContain("حفظ الفعالية");
    expect(create).toContain("اضغط أو اسحب الصورة هنا");
    expect(create).toContain("سيتم حفظها كمسودة دائماً");

    const edit = renderToStaticMarkup(
      <EventForm
        mode="edit"
        faculty={faculty}
        categories={categories}
        fields={fields}
        event={{
          id: "e1",
          title: event.title,
          description: event.description,
          summary: event.summary,
          facultyId: "f1",
          categoryId: "c1",
          fieldId: "field-a",
          organizer: event.organizer,
          format: "IN_PERSON",
          startAt: event.startAt,
          endAt: event.endAt,
          venue: event.venue,
          onlineUrl: null,
          registrationUrl: event.registrationUrl,
          coverImageUrl: event.coverImageUrl,
          status: "DRAFT",
        }}
      />,
    );
    expect(edit).toContain("تعديل الفعالية");
    expect(edit).toContain("حفظ التغييرات");
    expect(edit).toContain("الكلية المسندة");
    expect(edit).toContain("الغلاف محفوظ ولا يتغير هنا");
    expect(edit).toContain("الحالة محمية: مسودة فقط");
    // RHF applies defaultValues on mount, not in static markup.
  });

  it("skeletons mirror their surfaces", () => {
    const tableNoThumb = renderToStaticMarkup(
      <DataTableSkeleton columns={["الاسم", "الدور"]} rows={2} thumbnail={false} />,
    );
    expect(tableNoThumb).not.toContain("w-16");
    const tableThumb = renderToStaticMarkup(
      <DataTableSkeleton columns={["الصورة", "العنوان"]} rows={2} thumbnail />,
    );
    expect(tableThumb).toContain("w-16");

    const form = renderToStaticMarkup(<EventFormSkeleton />);
    expect(form).toContain("جارٍ تحميل نموذج الفعالية");
    // cover block (h-40) sits after the fields, before the actions
    expect(form.indexOf("h-40")).toBeGreaterThan(form.indexOf("h-28"));

    const home = renderToStaticMarkup(<HomePageSkeleton />);
    expect(home).toContain("grid-cols-2"); // faculties preview grid
    const assistant = renderToStaticMarkup(<AssistantSkeleton />);
    expect(assistant).toContain("bg-brand-deep-teal"); // welcome block
    expect(assistant).toContain("lg:grid-cols-[minmax(0,1fr)_18rem]"); // sidebar
    const preview = renderToStaticMarkup(<EventPreviewSkeleton />);
    expect(preview).toContain("max-w-4xl");
  });
});
