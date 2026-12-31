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
    <div className="sheet mx-3 my-8 grid max-w-6xl gap-10 rounded-[2rem] px-5 py-10 sm:mx-5 sm:px-10 sm:py-14 xl:mx-auto lg:grid-cols-[16rem_minmax(0,42rem)] lg:gap-16">
      <header className="lg:col-start-2">
        <h1 className="headline text-4xl leading-[1.1] tracking-[-0.035em] sm:text-6xl">
          {title}
        </h1>
        <p className="mt-5 text-lg leading-relaxed text-ink-2">{intro}</p>
        <p className="mt-2 text-sm text-ink-3">Cập nhật ngày {updatedAt}</p>
      </header>

      <nav
        aria-label="Mục lục"
        className="border-y border-line py-4 text-sm lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start lg:border-y-0 lg:py-2"
      >
        <ol className="space-y-1">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="block py-2 text-ink-2 max-lg:py-2.5 hover:text-ink hover:underline"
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
            <h2 className="headline text-2xl">{section.title}</h2>
            <div className="mt-3 space-y-3 leading-relaxed text-ink-2 [&_a]:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
              {section.content}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
