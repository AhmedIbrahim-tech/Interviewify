"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Brand } from "@/shared/components/Brand";
import { siteConfig } from "@/shared/config/site";
import { common } from "@/i18n/ar/common";
import { notFound } from "@/i18n/ar/public";

export default function NotFound() {
  const router = useRouter();

  useEffect(() => {
    document.title = `${notFound.title} | ${siteConfig.name}`;
  }, []);

  return (
    <main className="lost">
      <Link href="/" aria-label={common.homeAria}><Brand /></Link>
      <div className="lost__card">
        <p className="lost__code" aria-hidden>404</p>
        <h1>{notFound.title}</h1>
        <p>{notFound.text}</p>
        <div className="flex flex-wrap gap-3">
          <Link href="/" className="btn btn--primary">{notFound.home}</Link>
          <button type="button" onClick={() => router.back()} className="btn">
            <ArrowRight size={18} aria-hidden /> {notFound.back}
          </button>
        </div>
      </div>
    </main>
  );
}
