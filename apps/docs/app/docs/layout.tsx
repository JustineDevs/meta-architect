import { DocsLayout } from "fumadocs-ui/layouts/docs";
import type { ReactNode } from "react";
import { baseOptions } from "@/app/layout.config";
import { source } from "@/lib/source";

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <DocsLayout
      {...baseOptions()}
      tree={source.getPageTree()}
      sidebar={{
        footer: (
          <a
            key="technical-documentation"
            className="deepwiki-badge"
            href="https://deepwiki.com/JustineDevs/meta-architect"
            target="_blank"
            rel="noreferrer"
            aria-label="Read Meta-Architect technical documentation on DeepWiki"
          >
            Technical Documentation
          </a>
        ),
      }}
    >
      {children}
    </DocsLayout>
  );
}
