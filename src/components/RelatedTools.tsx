import Link from "next/link";
import {
  coreTools,
  educationalGuides,
  tutorialArticles,
} from "@/lib/seo-config";

interface RelatedToolsProps {
  currentPath?: string;
  heading?: string;
}

export default function RelatedTools({
  currentPath = "/",
  heading = "Explore Related Media Download Tools",
}: RelatedToolsProps) {
  const tools = coreTools.filter((tool) => tool.href !== currentPath).slice(0, 4);
  const allGuides = [...tutorialArticles, ...educationalGuides].filter(
    (g) => g.href !== currentPath
  );
  // Prioritize tutorials linked to the current tool first, then show up to 4 cards
  const prioritizedGuides = [
    ...allGuides.filter((g) => g.targetToolHref === currentPath),
    ...allGuides.filter((g) => g.targetToolHref !== currentPath),
  ].slice(0, 4);

  return (
    <section
      aria-labelledby="related-tools-heading"
      className="py-16 bg-white border-t border-slate-200 px-4"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2
            id="related-tools-heading"
            className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
          >
            {heading}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-600">
            Dedicated web utilities tailored for specific video formats, vertical feeds, audio conversion, and high-resolution cover art.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {tools.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="group flex flex-col justify-between p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-red-500 hover:shadow-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <div>
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-red-700 bg-red-50 border border-red-100 rounded-full px-2.5 py-0.5 mb-3">
                  {tool.badge}
                </span>
                <h3 className="font-bold text-slate-900 text-base mb-2 group-hover:text-red-600 transition-colors">
                  {tool.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {tool.description}
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-slate-900 group-hover:text-red-600 transition-colors">
                Launch {tool.shortTitle}
                <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 pt-8 border-t border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Tutorials &amp; Technical Format Guides
            </h3>
            <Link
              href="/tutorials"
              className="text-xs font-bold text-red-700 hover:text-red-800 hover:underline underline-offset-2"
            >
              Browse All Tutorials →
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {prioritizedGuides.map((guide) => (
              <Link
                key={guide.href}
                href={guide.href}
                className="group p-4 rounded-xl border border-slate-200 bg-white hover:border-red-500 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <span className="text-[11px] font-semibold text-red-700">
                  {guide.badge}
                </span>
                <div className="font-bold text-slate-900 text-sm mt-1 group-hover:text-red-600 transition-colors">
                  {guide.shortTitle}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {guide.description}
                </p>
              </Link>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-600">
            <Link
              href="/tutorials"
              className="text-red-700 hover:text-red-800 font-medium underline-offset-2 hover:underline"
            >
              All Video &amp; Audio Tutorials
            </Link>
            <span className="text-slate-400" aria-hidden="true">•</span>
            <Link
              href="/faq"
              className="text-red-700 hover:text-red-800 font-medium underline-offset-2 hover:underline"
            >
              Frequently Asked Questions (FAQ)
            </Link>
            <span className="text-slate-400" aria-hidden="true">•</span>
            <Link
              href="/about"
              className="text-red-700 hover:text-red-800 font-medium underline-offset-2 hover:underline"
            >
              About YTDL Streaming Architecture
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
