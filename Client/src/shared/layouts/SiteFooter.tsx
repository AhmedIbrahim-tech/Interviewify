import React from "react";
import Link from "next/link";
import { Brand } from "@/shared/components/Brand";
import { siteConfig } from "@/shared/config/site";
import { common } from "@/i18n/ar/common";
import { footer } from "@/i18n/ar/public";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-wrap site-footer__inner">
        <div>
          <Brand />
          <p>{footer.about}</p>
        </div>
        <nav aria-label={footer.nav} className="site-footer__links">
          <Link href="/">{common.allTopics}</Link>
          <Link href="/questions">{common.questionBank}</Link>
          <Link href="/login">{footer.admin}</Link>
        </nav>
        <p className="site-footer__copy">{siteConfig.copyright}</p>
      </div>
    </footer>
  );
}
