import { describe, expect, it } from "vitest";
import { arabicCount, formatExamplesCount } from "@/shared/utils/arabicPlural";

describe("arabicPlural", () => {
  it("formats practical example counts with proper Arabic pluralization", () => {
    expect(formatExamplesCount(0)).toBe("لا توجد أمثلة");
    expect(formatExamplesCount(1)).toBe("مثال واحد");
    expect(formatExamplesCount(2)).toBe("مثالان");
    expect(formatExamplesCount(3)).toBe("3 أمثلة");
    expect(formatExamplesCount(10)).toBe("10 أمثلة");
    expect(formatExamplesCount(11)).toBe("11 مثالًا");
    expect(formatExamplesCount(25)).toBe("25 مثالًا");
    expect(formatExamplesCount(100)).toBe("100 مثال");
    expect(formatExamplesCount(103)).toBe("103 أمثلة");
    expect(formatExamplesCount(111)).toBe("111 مثالًا");
  });

  it("supports custom plural forms via arabicCount", () => {
    const questions = arabicCount({
      zero: "لا توجد أسئلة",
      one: "سؤال واحد",
      two: "سؤالان",
      few: "أسئلة",
      many: "سؤالًا",
      other: "سؤال",
    });

    expect(questions(1)).toBe("سؤال واحد");
    expect(questions(2)).toBe("سؤالان");
    expect(questions(5)).toBe("5 أسئلة");
    expect(questions(12)).toBe("12 سؤالًا");
  });
});
