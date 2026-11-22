import type { FAQEntry } from "./StructuredData";

interface FAQSectionProps {
  faqs: FAQEntry[];
  title?: string;
  subtitle?: string;
  id?: string;
}

/**
 * Pure Server Component for FAQ rendering.
 * Uses native HTML <details> and <summary> elements so all questions and answers
 * are present in initial server-rendered HTML for search engine crawlers and
 * work without client-side JavaScript.
 */
export default function FAQSection({
  faqs,
  title = "Frequently Asked Questions",
  subtitle = "Clear, technical answers to common questions about formats, quality, compatibility, and fair use.",
  id = "faq",
}: FAQSectionProps) {
  if (!faqs || faqs.length === 0) return null;

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="py-12 sm:py-16 bg-slate-50 border-t border-slate-200 px-4"
    >
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8 sm:mb-10">
          <h2
            id={`${id}-heading`}
            className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              {subtitle}
            </p>
          )}
        </div>
        <div className="space-y-3">
          {faqs.map((faq, idx) => (
            <details
              key={faq.question}
              open={idx === 0}
              className="group border border-slate-200 rounded-xl bg-white overflow-hidden transition-colors"
            >
              <summary className="w-full flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 text-left font-semibold text-slate-900 hover:bg-slate-50 transition cursor-pointer list-none min-h-[48px]">
                <span className="text-sm sm:text-base pr-3">{faq.question}</span>
                <span
                  className="text-slate-400 transition-transform text-lg shrink-0 group-open:rotate-180"
                  aria-hidden="true"
                >
                  ▾
                </span>
              </summary>
              <div className="px-4 sm:px-5 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

