import { siteConfig } from "@/lib/seo-config";

export interface BreadcrumbEntry {
  name: string;
  item: string;
}

export interface FAQEntry {
  question: string;
  answer: string;
}

export interface HowToStepEntry {
  name: string;
  text: string;
}

interface StructuredDataProps {
  type?: "homepage" | "tool" | "page" | "guide";
  toolName?: string;
  toolDescription?: string;
  canonicalPath?: string;
  breadcrumbs?: BreadcrumbEntry[];
  faqs?: FAQEntry[];
  featureList?: string[];
  howToTitle?: string;
  howToDescription?: string;
  howToSteps?: HowToStepEntry[];
}

function JsonLdScript({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export default function StructuredData({
  type = "homepage",
  toolName = "YouTube Video Downloader",
  toolDescription = "Download public YouTube videos in HD, 4K, or SD directly in your browser. Free, instant, no software needed.",
  canonicalPath = "/",
  breadcrumbs,
  faqs,
  featureList,
  howToTitle,
  howToDescription,
  howToSteps,
}: StructuredDataProps) {
  const currentUrl = `${siteConfig.url}${canonicalPath === "/" ? "" : canonicalPath}`;

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    legalName: siteConfig.legalName,
    url: siteConfig.url,
    logo: `${siteConfig.url}/icon-512.png`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: siteConfig.contactEmail,
      availableLanguage: ["English"],
    },
  };

  const webSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    description: siteConfig.description,
  };

  // No fabricated ratings or reviews — strictly truthful WebApplication schema
  const webApplication = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: toolName,
    applicationCategory: "MultimediaApplication",
    applicationSubCategory: "Video & Audio Downloader",
    url: currentUrl,
    description: toolDescription,
    operatingSystem: "Windows, macOS, Linux, iOS, Android",
    browserRequirements: "Requires a modern web browser with JavaScript enabled",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    featureList: featureList ?? [
      "4K, 1440p, 1080p, and 720p MP4 video extraction",
      "Lossless audio/video stream remuxing via FFmpeg",
      "MP3 (192kbps LAME) and native M4A/Opus audio extraction",
      "YouTube Shorts and TikTok vertical video support",
      "Full-resolution YouTube thumbnail downloading",
      "No software installation or account registration required",
    ],
  };

  const howTo =
    howToSteps && howToSteps.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "HowTo",
          name: howToTitle || `How to Use ${toolName}`,
          description:
            howToDescription ||
            `Step-by-step instructions for downloading media using ${toolName} on ${siteConfig.name}.`,
          totalTime: "PT1M",
          tool: [
            {
              "@type": "HowToTool",
              name: "Modern Web Browser (Chrome, Safari, Firefox, Edge)",
            },
          ],
          step: howToSteps.map((s, idx) => ({
            "@type": "HowToStep",
            position: idx + 1,
            name: s.name,
            text: s.text,
          })),
        }
      : null;

  const defaultBreadcrumbs: BreadcrumbEntry[] =
    canonicalPath === "/"
      ? [{ name: "Home", item: siteConfig.url }]
      : [
          { name: "Home", item: siteConfig.url },
          { name: toolName, item: currentUrl },
        ];

  const activeBreadcrumbs =
    breadcrumbs && breadcrumbs.length > 0 ? breadcrumbs : defaultBreadcrumbs;

  const breadcrumbList = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: activeBreadcrumbs.map((b, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: b.name,
      item: b.item.startsWith("http")
        ? b.item
        : `${siteConfig.url}${b.item === "/" ? "" : b.item}`,
    })),
  };

  // Only emit FAQPage schema when visible FAQs are explicitly provided by the page
  const faqPage =
    faqs && faqs.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: {
              "@type": "Answer",
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <>
      <JsonLdScript data={organization} />
      {type === "homepage" && <JsonLdScript data={webSite} />}
      {(type === "homepage" || type === "tool") && (
        <JsonLdScript data={webApplication} />
      )}
      {howTo && <JsonLdScript data={howTo} />}
      <JsonLdScript data={breadcrumbList} />
      {faqPage && <JsonLdScript data={faqPage} />}
    </>
  );
}
