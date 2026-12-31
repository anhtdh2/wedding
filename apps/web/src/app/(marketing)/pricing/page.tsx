import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button, cn } from "@happywed/ui";
import { formatVnd } from "@/lib/format";
import {
  getImageQuota,
  PACKAGE_FEATURES,
  PACKAGE_NAMES,
  PACKAGE_ORIGINAL_PRICES_VND,
  PACKAGE_PRICES_VND,
} from "@/lib/package-tiers";
import { SECOND_INVITATION_PRICE_VND } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Bảng giá",
  description: "Làm thử miễn phí, trả một lần khi gửi thiệp cho khách.",
};

const PLANS = [
  {
    name: PACKAGE_NAMES.FREE,
    price: 0,
    description: "Làm thử cho ưng đã, chưa mất đồng nào.",
    features: [
      "Dùng thử mọi mẫu, sửa bao nhiêu lần cũng được",
      `Album tối đa ${getImageQuota("FREE")} ảnh`,
      "Thiệp có dòng chữ mờ, chưa nhận trả lời của khách",
    ],
    action: { href: "/dashboard/new", label: "Làm thử miễn phí" },
  },
  {
    name: PACKAGE_NAMES.SIGNATURE,
    price: PACKAGE_PRICES_VND.SIGNATURE,
    originalPrice: PACKAGE_ORIGINAL_PRICES_VND.SIGNATURE,
    description: "Đủ cho hầu hết đám cưới. Trả một lần cho mỗi thiệp.",
    features: PACKAGE_FEATURES.SIGNATURE,
    action: { href: "/dashboard", label: "Chọn Signature" },
    isMain: true,
  },
  {
    name: PACKAGE_NAMES.COUTURE,
    price: PACKAGE_PRICES_VND.COUTURE,
    originalPrice: PACKAGE_ORIGINAL_PRICES_VND.COUTURE,
    description: "Mẫu riêng, nhiều ảnh, có người sửa giúp.",
    features: PACKAGE_FEATURES.COUTURE,
    action: { href: "/dashboard", label: "Chọn Couture" },
  },
];

export default function PricingPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 pb-16 sm:px-6 sm:pt-14 sm:pb-24">
      <div className="text-center">
        <h1 className="headline mx-auto max-w-4xl text-[clamp(2.5rem,6vw,4.25rem)] leading-[1.08] tracking-[-0.04em]">
          Làm thử miễn phí, ưng rồi mới trả
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ink-3">
          Trả một lần cho mỗi thiệp, không thu thêm theo số khách.
        </p>
      </div>

      <div className="mt-12 grid items-stretch gap-4 sm:mt-16 lg:grid-cols-3 lg:gap-5">
        {PLANS.map((plan) => (
          <section
            key={plan.name}
            className={cn(
              "flex flex-col rounded-[2rem] p-7 sm:p-9",
              plan.isMain ? "bg-white shadow-lift ring-2 ring-brand max-lg:order-first" : "sheet",
            )}
          >
            <h2 className="headline text-xl">{plan.name}</h2>
            <p className="mt-6 flex flex-wrap items-baseline gap-x-2.5">
              <span className="text-[2.75rem] leading-none font-semibold tracking-[-0.045em] tabular-nums">
                {formatVnd(plan.price)}
              </span>
              {plan.originalPrice && (
                <s className="text-ink-3">
                  <span className="sr-only">Giá gốc </span>
                  {formatVnd(plan.originalPrice)}
                </s>
              )}
            </p>
            <p className="mt-3 leading-relaxed text-ink-3">{plan.description}</p>
            <Button size="lg" variant={plan.isMain ? "brand" : "outline"} className="mt-7 w-full" asChild>
              <Link href={plan.action.href}>{plan.action.label}</Link>
            </Button>
            <ul className="mt-8 space-y-3.5 border-t border-line-strong/60 pt-7 text-[0.9375rem] leading-relaxed">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-3">
                  <Check
                    aria-hidden="true"
                    strokeWidth={2.5}
                    className={cn("mt-1 h-4 w-4 shrink-0", plan.isMain ? "text-brand" : "text-ink-3")}
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <dl className="sheet mt-5 grid gap-8 rounded-[2rem] p-7 sm:grid-cols-2 sm:gap-16 sm:p-9">
        <div>
          <dt className="headline text-2xl">Thiệp thứ hai chỉ {formatVnd(SECOND_INVITATION_PRICE_VND)}</dt>
          <dd className="mt-2.5 max-w-md leading-relaxed text-ink-3">
            Nhà Trai, Nhà Gái mời riêng? Khi một thiệp đã xuất bản, thiệp sau của cùng tài khoản được
            giảm 50% gói Signature.
          </dd>
        </div>
        <div>
          <dt className="headline text-2xl">Nâng cấp chỉ trả phần chênh</dt>
          <dd className="mt-2.5 max-w-md leading-relaxed text-ink-3">
            Đã trả {formatVnd(PACKAGE_PRICES_VND.SIGNATURE)} cho Signature, lên Couture bạn chỉ trả
            thêm {formatVnd(PACKAGE_PRICES_VND.COUTURE - PACKAGE_PRICES_VND.SIGNATURE)}.
          </dd>
        </div>
      </dl>
    </div>
  );
}
