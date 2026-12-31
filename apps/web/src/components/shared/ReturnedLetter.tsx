import { WeddingBackdrop } from "@/components/festive/WeddingBackdrop";

interface ReturnedLetterProps {
  /** In the round postmark, e.g. "404". */
  postmark: string;
  /** The red rubber stamp. */
  stampText: string;
  title: string;
  description: string;
  /** Buttons and links. */
  children: React.ReactNode;
}

const AIRMAIL_BORDER =
  "repeating-linear-gradient(135deg, #a3323a 0 14px, #fffdf8 14px 28px, #34506b 28px 42px, #fffdf8 42px 56px)";

/** A page that could not be shown, as a wedding letter the post office sent back. */
export function ReturnedLetter({
  postmark,
  stampText,
  title,
  description,
  children,
}: ReturnedLetterProps) {
  return (
    <main className="grid min-h-[100dvh] content-center justify-items-center gap-10 overflow-hidden px-6 py-12 sm:gap-14">
      <WeddingBackdrop />
      <div
        aria-hidden="true"
        className="w-full max-w-md -rotate-3 rounded-sm p-2.5 shadow-[0_24px_60px_-20px_rgb(68_46_30/0.45)]"
        style={{ background: AIRMAIL_BORDER }}
      >
        <div className="relative aspect-[8/5] overflow-hidden bg-[#fffdf8] p-5 sm:p-6">
          <p className="text-2xl text-ink [font-family:var(--font-pinyon)] sm:text-3xl">
            Trân trọng kính mời
          </p>
          <div className="mt-4 w-1/2 space-y-4 sm:mt-6">
            <div className="border-b border-line-strong" />
            <div className="border-b border-line-strong" />
            <div className="w-2/3 border-b border-line-strong" />
          </div>

          <div className="absolute top-4 right-4 w-[24%] rotate-2 border-[5px] border-dotted border-[#fffdf8] bg-white outline outline-line-strong sm:top-5 sm:right-5">
            <img src="/demo/studio-bouquet.webp" alt="" className="aspect-[4/5] w-full object-cover" />
          </div>

          <svg
            viewBox="0 0 200 100"
            className="absolute top-[14%] right-[17%] w-[46%] -rotate-6 text-ink-2 opacity-75"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <circle cx="50" cy="50" r="44" />
            <circle cx="50" cy="50" r="31" strokeWidth="1.2" />
            <text
              x="50"
              y="58"
              textAnchor="middle"
              fill="currentColor"
              stroke="none"
              fontSize="22"
              fontWeight="600"
            >
              {postmark}
            </text>
            {[26, 42, 58, 74].map((y) => (
              <path key={y} d={`M96 ${y} q13 -9 26 0 t26 0 t26 0 t26 0`} />
            ))}
          </svg>

          <p className="absolute bottom-5 left-5 -rotate-6 rounded-md border-[3px] border-[#a3323a] px-3 py-1 text-base font-bold tracking-wide text-[#a3323a] sm:bottom-7 sm:left-8 sm:text-xl">
            {stampText}
          </p>
        </div>
      </div>

      <div className="max-w-md text-center">
        <h1 className="headline text-4xl leading-[1.1] tracking-[-0.035em] sm:text-5xl">
          {title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-ink-3">{description}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">{children}</div>
      </div>
    </main>
  );
}
