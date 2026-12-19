import { render, screen } from "@testing-library/react";
import { Provider } from "react-redux";
import { beforeEach, describe, expect, it, vi } from "vitest";
import QuestionDetailView from "@/modules/questions/views/QuestionDetailView";
import { ThemeProvider } from "@/shared/components/ThemeProvider";
import { questionService } from "@/shared/services/question.service";
import { answerVisibilityPref, sidebarCollapsedPref } from "@/shared/utils/readerPreferences";
import { readProgress } from "@/shared/utils/progress";
import { store } from "@/store";
import { ok, question } from "@/test/fixtures";

let mockQuestionId = "93";

vi.mock("next/navigation", () => ({
  useParams: () => ({ id: mockQuestionId }),
  usePathname: () => `/question/${mockQuestionId}`,
}));

describe("QuestionDetailView", () => {
  beforeEach(() => {
    mockQuestionId = "93";
    window.localStorage.clear();
    answerVisibilityPref.set(false);
    sidebarCollapsedPref.set(false);
  });
  it("shows مسودة badge beside difficulty badge for draft questions", async () => {
    vi.spyOn(questionService, "getById").mockResolvedValue(ok(question(93, { isActive: false, level: "Junior" })));
    vi.spyOn(questionService, "getBySubCategory").mockResolvedValue(ok([]));

    render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);

    expect(await screen.findByText("مسودة")).toBeTruthy();
    expect(screen.getByText("مبتدئ")).toBeTruthy();
    expect(screen.queryByText("منشور")).toBeNull();
  });

  it("does not show any publication status badge for published questions", async () => {
    vi.spyOn(questionService, "getById").mockResolvedValue(ok(question(93, { isActive: true, level: "Junior" })));
    vi.spyOn(questionService, "getBySubCategory").mockResolvedValue(ok([]));

    render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);

    expect(await screen.findByText("مبتدئ")).toBeTruthy();
    expect(screen.queryByText("مسودة")).toBeNull();
    expect(screen.queryByText("منشور")).toBeNull();
  });

  it("supports marking as studied and filtering module sidebar questions", async () => {
    const { fireEvent } = await import("@testing-library/react");
    vi.spyOn(questionService, "getById").mockResolvedValue(ok(question(93, { isActive: true, level: "Junior" })));
    vi.spyOn(questionService, "getBySubCategory").mockResolvedValue(ok([
      question(93, { titleAr: "ما هو LINQ؟" }),
      question(94, { titleAr: "ما هو Middleware؟" }),
    ]));

    render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);

    const markBtn = await screen.findByRole("button", { name: "فهمت السؤال" });
    expect(markBtn.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("0");

    fireEvent.click(markBtn);
    const doneBtn = await screen.findByRole("button", { name: "تم الفهم" });
    expect(doneBtn.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("50");
    expect(screen.getAllByText("50%").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByLabelText("تم الفهم")).toBeTruthy();

    // Clicking again undoes completion
    fireEvent.click(doneBtn);
    expect(await screen.findByRole("button", { name: "فهمت السؤال" })).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("0");

    const search = screen.getByPlaceholderText("ابحث في أسئلة الموضوع…");
    fireEvent.change(search, { target: { value: "Middleware" } });
    expect(screen.queryByText(/ما هو LINQ/)).toBeNull();
    expect(screen.getAllByText(/ما هو Middleware/).length).toBeGreaterThanOrEqual(1);
  });

  it("hides answer by default, toggles visibility, and persists across navigation without altering progress or sidebar", async () => {
    const { fireEvent } = await import("@testing-library/react");
    vi.spyOn(questionService, "getById").mockImplementation(async (id) =>
      ok(question(id, {
        isActive: true,
        level: "Junior",
        subCategoryId: id === 94 ? 2 : 1,
        categoryId: id === 94 ? 2 : 1,
        answerAr: `إجابة نموذجية للسؤال ${id}`,
      })),
    );
    vi.spyOn(questionService, "getBySubCategory").mockResolvedValue(ok([
      question(93, { titleAr: "سؤال أول" }),
      question(94, { titleAr: "سؤال ثانٍ" }),
    ]));

    const firstRender = render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);

    // Hidden by default for first-time visitors
    const showBtn = await screen.findByRole("button", { name: "إظهار الإجابة" });
    expect(showBtn.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("إجابة نموذجية للسؤال 93")).toBeNull();

    // Show answer -> persists in localStorage, leaves studied/ratings & sidebar untouched
    const progressBefore = readProgress();
    fireEvent.click(showBtn);
    expect(await screen.findByText("إجابة نموذجية للسؤال 93")).toBeTruthy();
    expect(screen.getByRole("button", { name: "إخفاء الإجابة" }).getAttribute("aria-expanded")).toBe("true");
    expect(window.localStorage.getItem("interviewify.reader.answerVisible.v1")).toBe("true");
    expect(readProgress().ratings).toEqual(progressBefore.ratings);
    expect(readProgress().studied).toEqual(progressBefore.studied);
    expect(sidebarCollapsedPref.read()).toBe(false);

    // Navigate to another question in a different module/category -> remains visible
    firstRender.unmount();
    mockQuestionId = "94";
    const secondRender = render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);
    expect(await screen.findByText("إجابة نموذجية للسؤال 94")).toBeTruthy();
    expect(screen.getByRole("button", { name: "إخفاء الإجابة" })).toBeTruthy();

    // Hide answer -> persists as hidden across navigation
    fireEvent.click(screen.getByRole("button", { name: "إخفاء الإجابة" }));
    expect(screen.queryByText("إجابة نموذجية للسؤال 94")).toBeNull();
    expect(window.localStorage.getItem("interviewify.reader.answerVisible.v1")).toBe("false");

    secondRender.unmount();
    mockQuestionId = "93";
    render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);
    expect(await screen.findByRole("button", { name: "إظهار الإجابة" })).toBeTruthy();
    expect(screen.queryByText("إجابة نموذجية للسؤال 93")).toBeNull();
  });

  it("toggles and persists sidebar collapsed preference independently from answer visibility", async () => {
    const { fireEvent } = await import("@testing-library/react");
    vi.spyOn(questionService, "getById").mockResolvedValue(ok(question(93, { isActive: true, answerAr: "إجابة" })));
    vi.spyOn(questionService, "getBySubCategory").mockResolvedValue(ok([question(93)]));

    const firstRender = render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);
    const collapseBtn = await screen.findByRole("button", { name: "إخفاء القائمة" });
    expect(collapseBtn.getAttribute("aria-expanded")).toBe("true");
    expect(collapseBtn.closest(".doc-sidebar")).toBeTruthy();

    fireEvent.click(collapseBtn);
    const expandAfterClick = await screen.findByRole("button", { name: "إظهار القائمة" });
    expect(expandAfterClick).toBeTruthy();
    expect(expandAfterClick.closest(".doc-topbar__start")).toBeTruthy();
    expect(window.localStorage.getItem("interviewify.reader.sidebarCollapsed.v1")).toBe("true");
    expect(answerVisibilityPref.read()).toBe(false);

    firstRender.unmount();
    render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);
    const expandBtn = await screen.findByRole("button", { name: "إظهار القائمة" });
    expect(expandBtn.getAttribute("aria-expanded")).toBe("false");
    expect(expandBtn.closest(".doc-topbar__start")).toBeTruthy();
  });

  it("renders practical examples accordion only when answer is visible and examples exist, and toggles items", async () => {
    const { fireEvent } = await import("@testing-library/react");
    vi.spyOn(questionService, "getById").mockResolvedValue(ok(question(93, {
      isActive: true,
      answerAr: "إجابة",
      examples: [
        {
          id: 101,
          questionId: 93,
          title: "مثال عملي أول",
          explanation: "شرح المثال الأول.",
          code: "Console.WriteLine(1);",
          language: "csharp",
          type: "PracticalExample",
          displayOrder: 1,
        },
        {
          id: 102,
          questionId: 93,
          title: "خطأ شائع",
          explanation: "شرح الخطأ الشائع.",
          code: null,
          language: null,
          type: "CommonMistakes",
          displayOrder: 2,
        },
      ],
    })));
    vi.spyOn(questionService, "getBySubCategory").mockResolvedValue(ok([question(93)]));

    render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);

    // Hidden when answer is hidden
    expect(await screen.findByRole("button", { name: "إظهار الإجابة" })).toBeTruthy();
    expect(screen.queryByText("أمثلة تطبيقية")).toBeNull();

    // Visible when answer is shown; first item expanded by default
    fireEvent.click(screen.getByRole("button", { name: "إظهار الإجابة" }));
    expect(await screen.findByText("أمثلة تطبيقية")).toBeTruthy();
    expect(screen.getByText("مثالان")).toBeTruthy();
    expect(screen.getByText("شرح المثال الأول.")).toBeTruthy();
    expect(screen.getByText((_text, element) => element?.tagName === "CODE" && element.textContent?.trim() === "Console.WriteLine(1);")).toBeTruthy();
    expect(screen.queryByText("شرح الخطأ الشائع.")).toBeNull();

    // Expand second example and collapse first
    const secondTrigger = screen.getByRole("button", { name: /خطأ شائع/ });
    fireEvent.click(secondTrigger);
    expect(secondTrigger.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("شرح الخطأ الشائع.")).toBeTruthy();

    // Hiding answer hides the entire examples section
    fireEvent.click(screen.getByRole("button", { name: "إخفاء الإجابة" }));
    expect(screen.queryByText("أمثلة تطبيقية")).toBeNull();
  });

  it("renders المصادر والمراجع only when answer is visible and references exist", async () => {
    const { fireEvent } = await import("@testing-library/react");
    vi.spyOn(questionService, "getById").mockResolvedValue(ok(question(93, {
      isActive: true,
      answerAr: "إجابة",
      references: [
        { id: 1, questionId: 93, title: "Angular Components", url: "https://angular.dev/guide/components", displayOrder: 1 },
      ],
    })));
    vi.spyOn(questionService, "getBySubCategory").mockResolvedValue(ok([question(93)]));

    render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);
    expect(await screen.findByRole("button", { name: "إظهار الإجابة" })).toBeTruthy();
    expect(screen.queryByText("المصادر والمراجع")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "إظهار الإجابة" }));
    expect(await screen.findByText("المصادر والمراجع")).toBeTruthy();
    const link = screen.getByRole("link", { name: "Angular Components" });
    expect(link.getAttribute("href")).toBe("https://angular.dev/guide/components");

    fireEvent.click(screen.getByRole("button", { name: "إخفاء الإجابة" }));
    expect(screen.queryByText("المصادر والمراجع")).toBeNull();
  });

  it("does not render examples section when question has no examples", async () => {
    const { fireEvent } = await import("@testing-library/react");
    vi.spyOn(questionService, "getById").mockResolvedValue(ok(question(93, { isActive: true, answerAr: "إجابة", examples: [] })));
    vi.spyOn(questionService, "getBySubCategory").mockResolvedValue(ok([question(93)]));

    render(<Provider store={store}><ThemeProvider><QuestionDetailView /></ThemeProvider></Provider>);
    fireEvent.click(await screen.findByRole("button", { name: "إظهار الإجابة" }));
    expect(await screen.findByText("إجابة")).toBeTruthy();
    expect(screen.queryByText("أمثلة تطبيقية")).toBeNull();
  });
});
