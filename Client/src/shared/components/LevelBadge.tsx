"use client";

import React from "react";
import { getQuestionLevelLabel, getQuestionLevelRank } from "@/shared/constants/questionLevels";
import type { QuestionLevel } from "@/shared/constants/questionLevels";

interface LevelBadgeProps {
  level: QuestionLevel | string | number | null | undefined;
  className?: string;
  size?: "sm" | "md";
}

/** Level ladder chip: name plus 1 to 4 bars, so colour is not the only signal. */
export function LevelBadge({ level, className = "" }: LevelBadgeProps) {
  const label = getQuestionLevelLabel(level);
  if (!label) return null;
  const rank = getQuestionLevelRank(level);

  return (
    <span className={`level ${className}`} data-level={rank}>
      <span className="level__bars" aria-hidden>
        {[1, 2, 3, 4].map((i) => <i key={i} data-on={i <= rank ? "" : undefined} />)}
      </span>
      {label}
    </span>
  );
}
