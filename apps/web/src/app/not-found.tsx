import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@happywed/ui";
import { ReturnedLetter } from "@/components/shared/ReturnedLetter";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

export default function NotFound() {
  return (
    <ReturnedLetter
      postmark="404"
      stampText="Sai địa chỉ"
      title="Link này chưa đúng"
      description="Có thể link bị thiếu vài chữ khi sao chép, hoặc thiệp đã đổi đường dẫn. Bạn mở lại tin nhắn mời, hoặc nhắn cô dâu chú rể xin link mới nhé."
    >
      <Button asChild>
        <Link href="/">Về trang chủ</Link>
      </Button>
      <Button variant="outline" asChild>
        <Link href="/themes">Xem các mẫu thiệp</Link>
      </Button>
    </ReturnedLetter>
  );
}
