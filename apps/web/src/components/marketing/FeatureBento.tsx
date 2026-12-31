import { Check, QrCode, X } from "lucide-react";
import { cn } from "@happywed/ui";
import { getThemePhoneImage } from "@/lib/theme-copy";

/** Three looks of the same couple, for the tile about changing one's mind. */
const SWAP_CODES = ["veil-forest-01", "royal-curtain-01", "seoul-lookbook-01"];

const REPLIES = [
  { name: "Cô Hạnh và gia đình", seats: 3 },
  { name: "Anh Quân", seats: 2 },
  { name: "Bé Na", seats: 0 },
];

function Tile({
  title,
  text,
  className,
  children,
}: {
  title: string;
  text: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("rise flex flex-col sheet overflow-hidden rounded-[2rem]", className)}>
      <div className="p-7 pb-0 sm:p-9 sm:pb-0">
        <h3 className="headline text-2xl leading-tight sm:text-[1.75rem]">{title}</h3>
        <p className="mt-2 max-w-md leading-relaxed text-pretty text-ink-3">{text}</p>
      </div>
      {children}
    </section>
  );
}

/** What the site takes off the couple's hands. Drawings, not screenshots. */
export function FeatureBento() {
  const seats = REPLIES.reduce((sum, reply) => sum + reply.seats, 0);
  return (
    <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
      <Tile
        title="Biết ngay ai đi, ai bận"
        text="Khách bấm trả lời, số người tự cộng để đặt mâm."
      >
        <div className="mt-auto p-7 sm:p-9">
          <p className="text-7xl font-semibold tracking-[-0.05em] tabular-nums">{seats}</p>
          <p className="text-sm text-ink-3">người sẽ tới</p>
          <ul className="mt-5 divide-y divide-line border-t border-line text-[15px]">
            {REPLIES.map(({ name, seats: count }) => (
              <li key={name} className="flex items-center gap-3 py-3">
                <span
                  className={cn(
                    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full",
                    count > 0 ? "bg-emerald-600 text-white" : "bg-fill text-ink-3",
                  )}
                >
                  {count > 0 ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                </span>
                <span className="min-w-0 flex-1 truncate">{name}</span>
                <span className="text-ink-3">{count > 0 ? `${count} người` : "Bận"}</span>
              </li>
            ))}
          </ul>
        </div>
      </Tile>

      <Tile
        title="Mừng cưới từ xa"
        text="Khách không về kịp thì quét mã. Nhà Trai, Nhà Gái mỗi bên một tài khoản."
        className="bg-[linear-gradient(150deg,#d9203c,#a50c25)] text-white [&_p]:text-white/85"
      >
        <div className="mt-auto flex justify-center p-8">
          <QrCode strokeWidth={1.1} className="h-40 w-40" />
        </div>
      </Tile>

      <Tile
        title="Đổi mẫu, không mất gì"
        text="Tên, ảnh, lịch cưới và danh sách khách giữ nguyên. Link đã gửi vẫn dùng được."
      >
        <div className="mt-auto flex justify-center gap-3 px-6 pt-8">
          {SWAP_CODES.map((code, index) => (
            <img
              key={code}
              src={getThemePhoneImage(code)}
              alt=""
              loading="lazy"
              className={cn(
                "aspect-[9/16] w-1/3 max-w-40 rounded-t-2xl object-cover object-top",
                index === 1 ? "mt-0" : "mt-8",
              )}
            />
          ))}
        </div>
      </Tile>
    </div>
  );
}
