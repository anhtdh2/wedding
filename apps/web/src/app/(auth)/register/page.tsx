import Link from "next/link";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

export default function RegisterPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-light [font-family:var(--font-display-serif)]">
            Tạo tài khoản Cặp đôi
          </CardTitle>
          <CardDescription>
            Bắt đầu tạo bản nháp thiệp cưới High-Art miễn phí và quản lý khách mời tập trung.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-stone-600">
            Luồng đăng ký tài khoản (Email/Password + Google OAuth) sẽ kết nối trực tiếp tới bảng{" "}
            <code>User</code> trong Prisma.
          </p>
          <Button className="w-full" asChild>
            <Link href="/login">Đi tới đăng nhập</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
