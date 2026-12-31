import Link from "next/link";
import { WeddingBackdrop } from "@/components/festive/WeddingBackdrop";
import { Wordmark } from "@/components/layout/Wordmark";
import { getThemePhoneImage } from "@/lib/theme-copy";

const SHOWN_THEMES = ["veil-ocean-01", "lacquer-scarlet-01", "arch-pearl-01"];

/** Signing in on the left; on a computer, three invitations stand on the right. */
export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-2">
      <WeddingBackdrop />
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <Link href="/" className="self-start rounded-md py-2 text-2xl focus-visible:outline-2 focus-visible:outline-brand">
          <Wordmark />
        </Link>
        <div className="sheet mx-auto my-auto w-full max-w-md rounded-[2rem] p-6 sm:p-10">
          <h1 className="headline text-4xl leading-[1.1] tracking-[-0.035em]">{title}</h1>
          <p className="mt-3 mb-8 leading-relaxed text-ink-3">{description}</p>
          {children}
        </div>
      </div>
      <div aria-hidden="true" className="hidden items-center justify-center gap-5 px-8 lg:flex">
        {SHOWN_THEMES.map((code, index) => (
          <img
            key={code}
            src={getThemePhoneImage(code)}
            alt=""
            className={`aspect-[390/844] w-60 min-w-0 shrink rounded-[1.75rem] object-cover object-top shadow-lift ${index === 1 ? "-translate-y-10" : "translate-y-10"}`}
          />
        ))}
      </div>
    </div>
  );
}
