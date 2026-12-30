import { Check, QrCode } from "lucide-react";
import { BRAND_NAME, SITE_HOST } from "@/lib/brand";
import { getDemoWedding } from "@/lib/demo-weddings";
import { defaultOgTitle } from "@/lib/og";

const GUEST = "Cô Hạnh";

function Bubble({ from, children }: { from: string; children: React.ReactNode }) {
  return (
    <div className="max-w-[85%] rounded-xl rounded-tl-sm bg-white px-3 py-2 text-[15px] shadow-xs">
      <p className="text-xs text-stone-500">{from}</p>
      {children}
    </div>
  );
}

/** What guests and couples see once the link is sent. A drawing, not a screenshot. */
export function ZaloStory() {
  const { groomName, brideName } = getDemoWedding("demo-royal-curtain")!;

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      <figure className="mx-auto w-full max-w-sm">
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-[#E2E8F1] text-stone-900 shadow-xl">
          <div className="bg-[#0068FF] px-5 py-3.5 text-white">
            <p className="font-semibold">Đại gia đình bên ngoại</p>
            <p className="text-xs text-white">32 thành viên</p>
          </div>
          <div className="space-y-3 px-4 py-5">
            <div className="ml-auto max-w-[88%] overflow-hidden rounded-xl rounded-tr-sm bg-[#D7E9FF] shadow-xs">
              <p className="px-3 pt-2 pb-2.5 text-[15px]">
                Con mời {GUEST} và gia đình tới dự lễ cưới của tụi con ạ!
              </p>
              <img
                src="/themes/royal-curtain-01.webp"
                alt="Ảnh bìa thiệp cưới hiện trong khung chat"
                loading="lazy"
                className="aspect-[1200/630] w-full object-cover"
              />
              <div className="bg-white px-3 py-2.5">
                <p className="text-[15px] leading-snug font-semibold">
                  Kính mời {GUEST} — {defaultOgTitle(groomName, brideName)}
                </p>
                <p className="mt-0.5 text-xs text-stone-500">{SITE_HOST}</p>
              </div>
            </div>
            <Bubble from={GUEST}>Thiệp đẹp quá con ơi. Nhà cô đi 3 người nhé!</Bubble>
          </div>
        </div>
        <figcaption className="mt-3 text-center text-xs text-stone-500">Hình minh họa</figcaption>
      </figure>

      <div>
        <h2 className="text-4xl leading-tight font-light text-balance [font-family:var(--font-display-serif)] sm:text-5xl">
          Gửi vào Zalo là thấy ảnh cưới và tên khách
        </h2>
        <p className="mt-4 max-w-lg leading-relaxed text-stone-600">
          Dán danh sách khách một lần, mỗi người có một link riêng. Ai mở thiệp cũng thấy tên mình ở
          ngay trang đầu.
        </p>
        <dl className="mt-8 divide-y divide-stone-200 border-y border-stone-200">
          <div className="flex items-center gap-4 py-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white">
              <Check className="h-6 w-6" />
            </span>
            <div>
              <dt className="font-medium">{GUEST} đi 3 người</dt>
              <dd className="text-sm text-stone-600">
                Khách bấm báo đi hay không, {BRAND_NAME} tự cộng để hai bạn đặt mâm.
              </dd>
            </div>
          </div>
          <div className="flex items-center gap-4 py-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-800 text-amber-200">
              <QrCode className="h-6 w-6" />
            </span>
            <div>
              <dt className="font-medium">Mừng cưới từ xa</dt>
              <dd className="text-sm text-stone-600">
                Khách không về kịp thì quét mã QR. Nhà Trai, Nhà Gái mỗi bên một tài khoản.
              </dd>
            </div>
          </div>
        </dl>
      </div>
    </div>
  );
}
