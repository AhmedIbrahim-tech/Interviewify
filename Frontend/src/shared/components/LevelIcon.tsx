"use client";

import React from "react";
import { Crown, Flame, GraduationCap, Sprout, Zap, type LucideIcon } from "lucide-react";
import { resolveQuestionLevel, type QuestionLevel } from "@/shared/constants/questionLevels";

const LEVEL_ICONS: Record<QuestionLevel, LucideIcon> = {
  Fresh: GraduationCap,
  Junior: Sprout,
  MidLevel: Flame,
  Senior: Zap,
  Expert: Crown,
};

interface LevelIconProps {
  level: QuestionLevel | string | number | null | undefined;
  size?: number;
  className?: string;
}

export function LevelIcon({ level, size = 14, className = "" }: LevelIconProps) {
  const resolved = resolveQuestionLevel(level);
  if (!resolved) return null;
  const Icon = LEVEL_ICONS[resolved];
  return <Icon size={size} strokeWidth={2.25} className={`level__icon ${className}`.trim()} aria-hidden />;
}
