"use client";

import React from "react";
import { getQuestionLevelLabel, getQuestionLevelRank } from "@/shared/constants/questionLevels";
import type { QuestionLevel } from "@/shared/constants/questionLevels";
import { LevelIcon } from "@/shared/components/LevelIcon";

interface LevelBadgeProps {
  level: QuestionLevel | string | number | null | undefined;
  className?: string;
  size?: "sm" | "md";
}

/** Difficulty level chip: distinct Lucide icon + Arabic label on level color. */
export function LevelBadge({ level, className = "", size = "sm" }: LevelBadgeProps) {
  const label = getQuestionLevelLabel(level);
  if (!label) return null;
  const rank = getQuestionLevelRank(level);

  return (
    <span className={`level ${className}`} data-level={rank}>
      <LevelIcon level={level} size={size === "md" ? 16 : 14} />
      {label}
    </span>
  );
}
