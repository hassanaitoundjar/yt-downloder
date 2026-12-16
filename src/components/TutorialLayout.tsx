import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import StructuredData, {
  type FAQEntry,
  type HowToStepEntry,
} from "@/components/StructuredData";
import FAQSection from "@/components/FAQSection";
import RelatedTools from "@/components/RelatedTools";
import { siteConfig, tutorialArticles } from "@/lib/seo-config";

export interface TutorialTocItem {
  id: string;
  label: string;
}

interface TutorialLayoutProps {
  canonicalPath: string;
  breadcrumbLabel: string;
  badge: string;
  title: string;
  lead: string;
  schemaHeadline: string;
  schemaDescription: string;
  readTime: string;
  lastUpdatedDisplay?: string;
  datePublished?: string;
  dateModified?: string;
  primaryToolHref: string;
  primaryToolLabel: string;
  primaryToolNote: string;
  toc?: TutorialTocItem[];
  howToTitle?: string;
  howToDescription?: string;
  howToSteps?: HowToStepEntry[];
  faqs: FAQEntry[];
  faqTitle: string;
  faqSubtitle: string;
  children: React.ReactNode;
}

export default function TutorialLayout({
  canonicalPath,
  breadcrumbLabel,
  badge,
  title,
  lead,
  schemaHeadline,
  schemaDescription,
  readTime,
  lastUpdatedDisplay = "December 16, 2026",
  datePublished = "2026-12-16",
  dateModified = siteConfig.lastUpdated,
  primaryToolHref,
  primaryToolLabel,
  primaryToolNote,
  toc,
  howToTitle,
  howToDescription,
  howToSteps,
  faqs,
  faqTitle,
  faqSubtitle,
  children,
}: TutorialLayoutProps) {
  const siblingTutorials = tutorialArticles.filter(
    (t) => t.href !== canonicalPath
  );

  return (
    <div className="flex flex-col min-h-screen bg-white text-slate-900">
      <StructuredData
        type="guide"
        toolName={schemaHeadline}
        toolDescription={schemaDescription}
        canonicalPath={canonicalPath}
        datePublished={datePublished}
        dateModified={dateModified}
        breadcrumbs={[
          { name: "Home", item: siteConfig.url },
          { name: "Tutorials", item: `${siteConfig.url}/tutorials` },
          { name: breadcrumbLabel, item: `${siteConfig.url}${canonicalPath}` },
        ]}
        faqs={faqs}
        howToTitle={howToTitle}
        howToDescription={howToDescription}
        howToSteps={howToSteps}
      />

      <div className="bg-slate-50 border-b border-slate-200/70">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Tutorials", href: "/tutorials" },
            { label: breadcrumbLabel, href: canonicalPath },
          ]}
        />
      </div>

      <article className="py-10 sm:py-14 px-4">
        <div className="max-w-4xl mx-auto space-y-10 sm:space-y-12">
          <header className="border-b border-slate-200 pb-8">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-3 py-1">
                {badge}
              </span>
              <span className="text-slate-500 font-medium">
                {readTime} • Updated {lastUpdatedDisplay}
              </span>
            </div>

            <h1 className="mt-4 text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              {title}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed">
              {lead}
            </p>

            {/* Direct Action Bar to Corresponding Tool */}
            <div className="mt-6 p-4 sm:p-5 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs sm:text-sm text-slate-700">
                <span className="font-bold text-slate-900">Ready to try it?</span>{" "}
                {primaryToolNote}
              </div>
              <Link
                href={primaryToolHref}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs sm:text-sm font-bold hover:bg-slate-800 transition shrink-0 min-h-[42px] focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <span>Open {primaryToolLabel}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            {toc && toc.length > 0 && (
              <nav
                aria-label="Tutorial sections"
                className="mt-5 flex flex-wrap gap-2 text-xs font-semibold"
              >
                {toc.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-800 hover:bg-red-50 hover:text-red-700 transition"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            )}
          </header>

          {children}

          {/* Related Tutorials Cluster Navigation */}
          <aside
            aria-labelledby="more-tutorials-heading"
            className="pt-8 border-t border-slate-200"
          >
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2
                id="more-tutorials-heading"
                className="text-lg font-bold text-slate-900"
              >
                More Step-by-Step Tutorials
              </h2>
              <Link
                href="/tutorials"
                className="text-xs font-bold text-red-700 hover:underline"
              >
                View All Tutorials →
              </Link>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              {siblingTutorials.map((tut) => (
                <Link
                  key={tut.href}
                  href={tut.href}
                  className="group p-4 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-red-500 transition-all"
                >
                  <span className="text-[11px] font-semibold text-red-700">
                    {tut.badge}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm mt-1 group-hover:text-red-600 transition-colors">
                    {tut.shortTitle}
                  </h3>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </article>

      <FAQSection faqs={faqs} title={faqTitle} subtitle={faqSubtitle} />

      <RelatedTools currentPath={canonicalPath} />
    </div>
  );
}
