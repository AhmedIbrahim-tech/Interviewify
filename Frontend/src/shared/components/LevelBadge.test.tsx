import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LevelBadge } from "@/shared/components/LevelBadge";
import { QUESTION_LEVELS } from "@/shared/constants/questionLevels";

describe("LevelBadge", () => {
  it("renders all five difficulty levels with Arabic labels and Lucide SVG icons without bars", () => {
    const { container } = render(
      <div>
        {QUESTION_LEVELS.map(({ value }) => (
          <LevelBadge key={value} level={value} />
        ))}
      </div>,
    );

    expect(screen.getByText("حديث التخرج")).toBeTruthy();
    expect(screen.getByText("مبتدئ")).toBeTruthy();
    expect(screen.getByText("متوسط")).toBeTruthy();
    expect(screen.getByText("متقدم")).toBeTruthy();
    expect(screen.getByText("خبير")).toBeTruthy();
    expect(container.querySelectorAll(".level__icon").length).toBe(5);
    expect(container.querySelector(".level__bars")).toBeNull();
  });
});
