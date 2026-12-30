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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-4xl font-light text-balance [font-family:var(--font-display-serif)] sm:text-5xl">
        Làm thử miễn phí, ưng rồi mới trả
      </h1>
      <p className="mt-3 max-w-xl leading-relaxed text-stone-600">
        Trả một lần cho mỗi thiệp, không thu thêm theo số khách.
      </p>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {PLANS.map((plan) => (
          <section
            key={plan.name}
            className={cn(
              "flex flex-col rounded-3xl border p-6 sm:p-8",
              plan.isMain ? "border-stone-900 bg-stone-900 text-stone-50" : "border-stone-200 bg-white",
            )}
          >
            <h2 className="text-2xl [font-family:var(--font-display-serif)]">{plan.name}</h2>
            <p className="mt-4 flex flex-wrap items-baseline gap-x-3">
              <span className="text-4xl font-semibold tabular-nums">{formatVnd(plan.price)}</span>
              {plan.originalPrice && (
                <s className={plan.isMain ? "text-stone-300" : "text-stone-500"}>
                  <span className="sr-only">Giá gốc </span>
                  {formatVnd(plan.originalPrice)}
                </s>
              )}
            </p>
            <p className={cn("mt-2 text-sm", plan.isMain ? "text-stone-300" : "text-stone-600")}>
              {plan.description}
            </p>
            <ul className="mt-6 mb-8 space-y-3 text-sm leading-relaxed">
              {plan.features.map((feature) => (
                <li key={feature} className="flex gap-2.5">
                  <Check
                    aria-hidden="true"
                    className={cn(
                      "mt-0.5 h-4 w-4 shrink-0",
                      plan.isMain ? "text-amber-200" : "text-emerald-700",
                    )}
                  />
                  {feature}
                </li>
              ))}
            </ul>
            <Button
              size="lg"
              variant={plan.isMain ? "secondary" : "outline"}
              className="mt-auto w-full"
              asChild
            >
              <Link href={plan.action.href}>{plan.action.label}</Link>
            </Button>
          </section>
        ))}
      </div>

      <dl className="mt-12 grid gap-8 border-t border-stone-200 pt-8 sm:grid-cols-2">
        <div>
          <dt className="font-medium">
            Thiệp thứ hai chỉ {formatVnd(SECOND_INVITATION_PRICE_VND)}
          </dt>
          <dd className="mt-1.5 max-w-md text-sm leading-relaxed text-stone-600">
            Nhà Trai, Nhà Gái mời riêng? Khi một thiệp đã xuất bản, thiệp sau của cùng tài khoản được
            giảm 50% gói Signature.
          </dd>
        </div>
        <div>
          <dt className="font-medium">Nâng cấp chỉ trả phần chênh</dt>
          <dd className="mt-1.5 max-w-md text-sm leading-relaxed text-stone-600">
            Đã trả {formatVnd(PACKAGE_PRICES_VND.SIGNATURE)} cho Signature, lên Couture bạn chỉ trả
            thêm {formatVnd(PACKAGE_PRICES_VND.COUTURE - PACKAGE_PRICES_VND.SIGNATURE)}.
          </dd>
        </div>
      </dl>
    </div>
  );
}
