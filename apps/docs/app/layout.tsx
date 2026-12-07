import { Analytics } from "@vercel/analytics/next";
import { RootProvider } from "fumadocs-ui/provider/next";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { site } from "@/lib/site";
import "./global.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  keywords: [
    "AI coding agent workflow",
    "AI coding agent orchestration",
    "Maestro agent workflow",
    "Meta-Architect",
    "verified AI coding",
  ],
  alternates: { canonical: site.url },
  openGraph: {
    title: site.name,
    description: site.description,
    url: site.url,
    siteName: site.name,
    type: "website",
    images: [{ url: "/maestro-workflow.svg", alt: "How Meta-Architect guides an AI coding task" }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.name,
    description: site.description,
    images: ["/maestro-workflow.svg"],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#nd-page">
          Skip to content
        </a>
        <RootProvider
          search={{ options: { type: "static" } }}
          theme={{
            attribute: "class",
            defaultTheme: "system",
            enableSystem: true,
            disableTransitionOnChange: true,
            storageKey: "meta-architect-theme",
          }}
        >
          {children}
        </RootProvider>
        <script
          type="application/ld+json"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: static, repository-owned JSON-LD metadata
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "SoftwareApplication",
                  name: site.name,
                  applicationCategory: "DeveloperApplication",
                  operatingSystem: "macOS, Linux, Windows",
                  description: site.description,
                  url: site.url,
                  codeRepository: site.repository,
                  license: "https://opensource.org/license/mit/",
                },
                {
                  "@type": "WebSite",
                  name: site.name,
                  url: site.url,
                  description: site.description,
                },
              ],
            }),
          }}
        />
        <Analytics />
      </body>
    </html>
  );
}
