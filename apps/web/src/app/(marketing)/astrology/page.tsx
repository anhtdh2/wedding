import type { Metadata } from "next";
import { CoupleMatcher } from "@/components/astrology/CoupleMatcher";

export const metadata: Metadata = {
  title: "Chọn thiệp theo cung mệnh",
  description: "Nhập ngày sinh hai bạn để xem cung hoàng đạo, tuổi âm lịch, mệnh Ngũ Hành và mẫu thiệp hợp.",
};

export default function AstrologyPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <CoupleMatcher
        title={
          <h1 className="text-4xl font-light text-balance [font-family:var(--font-display-serif)] sm:text-5xl">
            Chọn thiệp hợp mệnh hai bạn
          </h1>
        }
      >
        Nhập ngày sinh dương lịch. Mình tính cung hoàng đạo, tuổi âm lịch và mệnh Ngũ Hành, rồi xếp các
        mẫu từ hợp nhất trở xuống.
      </CoupleMatcher>
    </div>
  );
}
