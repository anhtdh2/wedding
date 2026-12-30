"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";
import { withCallbackUrl } from "@/lib/auth-links";
import { BRAND_NAME } from "@/lib/brand";
import { sanitizeCallbackUrl } from "@/lib/validation";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = sanitizeCallbackUrl(searchParams.get("callbackUrl"));

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setError("Email hoặc mật khẩu chưa đúng.");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError("Mất kết nối. Bạn thử lại nhé.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="text-2xl font-light [font-family:var(--font-display-serif)]">
          Đăng nhập {BRAND_NAME}
        </CardTitle>
        <CardDescription>
          Vào xem ai đã nhận lời, hoặc sửa tiếp thiệp đang làm dở.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <label htmlFor="login-email" className="mb-1 block font-medium text-stone-700">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-base outline-none focus:border-stone-900"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1 block font-medium text-stone-700">
              Mật khẩu
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-base outline-none focus:border-stone-900"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          )}

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </form>

        <div className="relative py-1 text-center text-xs text-stone-400">
          <span className="bg-white px-2">hoặc</span>
        </div>

        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => signIn("google", { callbackUrl })}
        >
          Tiếp tục với Google
        </Button>

        <div className="flex justify-between pt-2 text-xs text-stone-500">
          <Link href={withCallbackUrl("/register", searchParams.get("callbackUrl"))} className="underline hover:text-stone-900">
            Chưa có tài khoản? Đăng ký
          </Link>
          <Link href="/" className="underline hover:text-stone-900">
            Về trang chủ
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-4 py-8">
      <React.Suspense fallback={<div className="text-sm text-stone-500">Đang tải...</div>}>
        <LoginFormInner />
      </React.Suspense>
    </div>
  );
}
