import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QuestionCard } from "@/modules/dashboard/questions/components/QuestionCard";
import { question } from "@/test/fixtures";

describe("QuestionCard", () => {
  it("renders header badges, separate category/topic lines, Arabic examples count, and footer actions", () => {
    const onView = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    const onToggleStatus = vi.fn();

    render(
      <ul>
        <QuestionCard
          question={question(42, {
            titleAr: "ما الفرق بين IQueryable و IEnumerable؟",
            categoryName: "EF Core",
            subCategoryName: "Querying",
            level: "MidLevel",
            isActive: true,
            examplesCount: 3,
          })}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          onToggleStatus={onToggleStatus}
          openHref="/question/42"
        />
      </ul>,
    );

    expect(screen.getByText("متوسط")).toBeTruthy();
    expect(screen.getByText("منشور")).toBeTruthy();
    expect(screen.getByText(/ما الفرق بين IQueryable/)).toBeTruthy();
    expect(screen.getByText("التصنيف:")).toBeTruthy();
    expect(screen.getByText("EF Core")).toBeTruthy();
    expect(screen.getByText("الموضوع:")).toBeTruthy();
    expect(screen.getByText("Querying")).toBeTruthy();
    expect(screen.getByText("3 أمثلة")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /عرض:/ }));
    expect(onView).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: /تعديل:/ }));
    expect(onEdit).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("menuitem", { name: "تحويل إلى مسودة", hidden: true }));
    expect(onToggleStatus).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("menuitem", { name: "حذف", hidden: true }));
    expect(onDelete).toHaveBeenCalledWith(42);
  });
});
