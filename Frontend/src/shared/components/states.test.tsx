import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AccessDeniedState, EmptyState, ErrorState, InlineAlert } from "@/shared/components/states";

describe("Shared Feedback System (states)", () => {
  it("renders ErrorState with neutral card structure, Arabic title/description, and retry action", () => {
    const onRetry = vi.fn();
    render(
      <ErrorState
        title="تعذر تحميل الأسئلة"
        description="لم نتمكن من الاتصال بالخادم في الوقت الحالي."
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("تعذر تحميل الأسئلة")).toBeTruthy();
    expect(screen.getByText("لم نتمكن من الاتصال بالخادم في الوقت الحالي.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "حاول مرة أخرى" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders InlineAlert with subtle variant and optional retry", () => {
    const onRetry = vi.fn();
    render(<InlineAlert title="تعذر تحميل الموضوعات" description="حاول مرة أخرى بعد قليل." variant="warning" onRetry={onRetry} />);
    expect(screen.getByRole("alert").className).toContain("inline-alert--warning");
    expect(screen.getByText("تعذر تحميل الموضوعات")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "حاول مرة أخرى" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders EmptyState and AccessDeniedState with actions", () => {
    render(
      <>
        <EmptyState title="لا توجد نتائج" description="جرّب كلمة أخرى." />
        <AccessDeniedState />
      </>,
    );
    expect(screen.getByText("لا توجد نتائج")).toBeTruthy();
    expect(screen.getByText("غير مصرح بالوصول")).toBeTruthy();
  });
});
