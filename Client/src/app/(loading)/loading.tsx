import React from "react";
import { common } from "@/i18n/ar/common";

export default function Loading() {
  return (
    <div className="site">
      <div className="site-wrap site-main skeleton-list" aria-busy="true" aria-label={common.loading}>
        <span className="skeleton h-12 w-2/3" />
        <span className="skeleton h-6 w-1/2" />
        {[1, 2, 3, 4].map((i) => <span key={i} className="skeleton h-20" />)}
      </div>
    </div>
  );
}
