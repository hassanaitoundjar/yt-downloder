import Link from "next/link";
import { coreTools } from "@/lib/seo-config";

interface RelatedToolsProps {
  currentPath?: string;
  heading?: string;
}

export default function RelatedTools({
  currentPath = "/",
  heading = "Explore Related Media Download Tools",
}: RelatedToolsProps) {
  const tools = coreTools.filter((tool) => tool.href !== currentPath);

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
              className="group flex flex-col justify-between p-6 rounded-2xl border border-slate-200 bg-slate-50/60 hover:bg-white hover:border-red-500 hover:shadow-md transition-all"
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
                Open {tool.shortTitle}
                <span aria-hidden="true">→</span>
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-slate-200/80 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-600">
          <span className="font-semibold text-slate-800">Helpful Guides:</span>
          <Link
            href="/how-to-download-videos"
            className="text-red-700 hover:text-red-800 font-medium underline-offset-2 hover:underline"
          >
            How to Download Videos on Desktop, iPhone & Android
          </Link>
          <span className="text-slate-400" aria-hidden="true">•</span>
          <Link
            href="/faq"
            className="text-red-700 hover:text-red-800 font-medium underline-offset-2 hover:underline"
          >
            Video Formats, Codecs & Troubleshooting FAQ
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
    </section>
  );
}
