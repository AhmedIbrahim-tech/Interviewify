import { describe, expect, it } from "vitest";
import { questionTitle, matchesSearch } from "@/shared/utils/content";
import { bidiSafe } from "@/i18n/ar/dashboard";

describe("questionTitle & bidiSafe", () => {
  it("isolates trailing punctuation on code tokens inside Arabic titles", () => {
    expect(questionTitle({ title: "Equals", titleAr: "ما الفرق بين == وEquals()؟" }).text).toContain("Equals()\u200E");
    expect(questionTitle({ title: "Nullable", titleAr: "اشرح Nullable Value Types مثل int؟ أو int?" }).text).toContain("int?\u200E");
    expect(questionTitle({ title: "Switch", titleAr: "ما هو switch expression في C# 8+؟" }).text).toContain("8+\u200E");
    expect(questionTitle({ title: "Middleware", titleAr: "ما هو Middleware؟" }).text).toContain("Middleware\u200E؟");
  });

  it("keeps bidiSafe protecting C#, F#, C++, Equals(), and int?", () => {
    expect(bidiSafe("أسئلة C# و C++")).toBe("أسئلة C#\u200E و C++\u200E");
    expect(bidiSafe("الفرق بين Equals() و int?")).toBe("الفرق بين Equals()\u200E و int?\u200E");
  });

  it("normalizes missing spaces between Arabic words and English terms without breaking single-letter prefixes", () => {
    expect(questionTitle({ title: "LINQ", titleAr: "استخدمLINQفي الاستعلام" }).text).toBe("استخدم LINQ في الاستعلام");
    expect(questionTitle({ title: "Equals", titleAr: "ما الفرق بين == وEquals()؟" }).text).toContain("وEquals()\u200E");
  });

  it("matches Arabic and English search terms across fields", () => {
    expect(matchesSearch("المصادقة jwt", ["Authentication", "شرح المصادقة باستخدام JWT"])).toBe(true);
    expect(matchesSearch("ef core", ["Entity Framework", "EF Core Basics"])).toBe(true);
  });
});
