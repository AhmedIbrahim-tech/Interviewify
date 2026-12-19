"use client";

import React from "react";
import { common } from "@/i18n/ar/common";

/** Page-level loading indicator. Wrap in a centred container for full-page use. */
export function LoadingSpinner() {
  return <span className="spinner" role="status" aria-label={common.loading} />;
}
