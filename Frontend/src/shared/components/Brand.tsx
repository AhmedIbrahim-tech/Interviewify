import React from "react";

/** The "ify" lettermark. Inline so the offset shadow follows the theme; app/icon.svg is the same drawing. */
export function BrandMark() {
  return (
    <svg className="brand__mark" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <rect x="8" y="8" width="54" height="54" rx="14" fill="var(--shadow)" />
      <rect x="3" y="3" width="54" height="54" rx="14" fill="#2EE6A6" stroke="#1A1523" strokeWidth="3" />
      <g transform="translate(30 30) scale(0.86) skewX(-8) translate(-34.8 -34)" fill="none" stroke="#1A1523" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 29v15"/><path d="M16 18.500v.01" strokeWidth="8"/>
        <path d="M28 44V24q0-6.500 7.500-6M23 29h10"/>
        <path d="M41.500 29l6 14M54.500 29l-9.500 21q-1.500 3-5.500 2.500"/>
      </g>
    </svg>
  );
}

export function Brand() {
  return (
    <span className="brand" dir="ltr">
      <BrandMark />
      <span>Interview<b>ify</b></span>
    </span>
  );
}
