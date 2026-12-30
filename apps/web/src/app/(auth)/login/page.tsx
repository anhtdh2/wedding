import Link from "next/link";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

export default function LoginPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-light [font-family:var(--font-display-serif)]">
            Đăng nhập HappyWed
          </CardTitle>
          <CardDescription>
            Đăng nhập bằng Email/Mật khẩu hoặc Google OAuth (Auth.js v5).
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form action="/api/auth/signin" method="GET" className="space-y-3">
            <Button type="submit" className="w-full">
              Tiếp tục với Auth.js Sign In
            </Button>
          </form>
          <div className="flex justify-between text-xs text-stone-500">
            <Link href="/register" className="underline">
              Chưa có tài khoản? Đăng ký
            </Link>
            <Link href="/" className="underline">
              Về trang chủ
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
