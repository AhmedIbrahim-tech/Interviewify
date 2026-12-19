import React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { common } from "@/i18n/ar/common";

interface PaginationProps {
  page: number;
  totalPages: number;
  totalCount: number;
  pageSize: number;
  hrefFor: (page: number) => string;
}

export function Pagination({ page, totalPages, totalCount, pageSize, hrefFor }: PaginationProps) {
  const arrow = (target: number, label: string, Icon: typeof ChevronLeft) =>
    target < 1 || target > totalPages ? (
      <span className="btn btn--icon" aria-disabled="true" aria-label={label} role="link"><Icon size={18} /></span>
    ) : (
      <Link className="btn btn--icon" href={hrefFor(target)} aria-label={label}><Icon size={18} /></Link>
    );

  return (
    <nav className="pagination" aria-label={common.pagination}>
      <span><bdi dir="ltr">{(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount)}</bdi> {common.of} {totalCount}</span>
      <span className="pagination__nav">
        {arrow(page - 1, common.previousPage, ChevronRight)}
        <span>{page} {common.of} {totalPages}</span>
        {arrow(page + 1, common.nextPage, ChevronLeft)}
      </span>
    </nav>
  );
}
