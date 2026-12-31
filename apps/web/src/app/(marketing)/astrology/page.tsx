import type { Metadata } from "next";
import { analyzePerson } from "@happywed/astrology";
import { CoupleMatcher } from "@/components/astrology/CoupleMatcher";
import { SignExplorer } from "@/components/astrology/SignExplorer";

export const metadata: Metadata = {
  title: "Chuyện của hai bạn, kể từ hai ngày sinh",
  description:
    "Nhập ngày sinh để đọc chuyện của từng người, chuyện khi hai bạn về chung một nhà, và xem mẫu thiệp hợp cung mệnh.",
};

// The portrait shown first is the sign of the current season
export const revalidate = 3600;

export default function AstrologyPage() {
  const season = analyzePerson(new Date()).zodiac;
  return (
    <>
      <section className="px-5 py-10 sm:px-6 sm:py-14">
        <div className="mx-auto max-w-6xl">
          <CoupleMatcher
            title={
              <h1 className="headline text-[clamp(2.5rem,6vw,4.25rem)] leading-[1.08] tracking-[-0.04em]">
                Hai ngày sinh, một câu chuyện
              </h1>
            }
          >
            Mỗi người có một cách thương riêng. Nhập ngày sinh dương lịch để đọc về từng người, về lúc hai bạn về chung
            một nhà, rồi chọn tấm thiệp hợp với câu chuyện đó.
          </CoupleMatcher>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pt-10 pb-20 sm:px-6 sm:pt-14 sm:pb-28">
        <h2 className="headline max-w-2xl text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.1] tracking-[-0.035em]">
          Bạn thương theo cách nào?
        </h2>
        <p className="mt-4 mb-10 max-w-xl text-lg leading-relaxed text-ink-2">
          Đang là mùa của {season.nameVi}. Chạm vào cung của bạn, hoặc cung của người bạn đang nghĩ tới.
        </p>
        <SignExplorer initialSign={season.sign} />
      </section>
    </>
  );
}
