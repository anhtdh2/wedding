export interface LegalSection {
  id: string;
  title: string;
  content: React.ReactNode;
}

interface LegalPageProps {
  title: string;
  intro: string;
  /** As shown, e.g. "30/12/2026". */
  updatedAt: string;
  sections: LegalSection[];
}

export function LegalPage({ title, intro, updatedAt, sections }: LegalPageProps) {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[16rem_minmax(0,42rem)] lg:gap-16">
      <header className="lg:col-start-2">
        <h1 className="text-4xl font-light text-balance [font-family:var(--font-display-serif)] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 leading-relaxed text-stone-700">{intro}</p>
        <p className="mt-2 text-sm text-stone-500">Cập nhật ngày {updatedAt}</p>
      </header>

      <nav
        aria-label="Mục lục"
        className="border-y border-stone-200 py-4 text-sm lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start lg:border-y-0 lg:py-2"
      >
        <ol className="space-y-1">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="block py-1.5 text-stone-600 hover:text-stone-900 hover:underline"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-10 lg:col-start-2">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-24">
            <h2 className="text-2xl [font-family:var(--font-display-serif)]">{section.title}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-stone-700 [&_a]:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
              {section.content}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
