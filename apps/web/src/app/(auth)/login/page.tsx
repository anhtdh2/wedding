"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@happywed/ui";
import { AuthField } from "@/components/auth/AuthField";
import { Form } from "@/components/shared/Form";
import { AuthShell } from "@/components/auth/AuthShell";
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
    <div className="space-y-5">
        <Form onSubmit={handleSubmit} className="space-y-4 text-sm">
          <AuthField
            label="Email"
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
          />

          <AuthField
            label="Mật khẩu"
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
          />

          {error && (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          )}

          <Button type="submit" size="lg" disabled={loading} className="w-full">
            {loading ? "Đang đăng nhập..." : "Đăng nhập"}
          </Button>
        </Form>

        <div className="flex items-center gap-4 text-sm text-ink-3 before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
          hoặc
        </div>

        <Button
          type="button"
          size="lg"
          variant="outline"
          className="w-full"
          onClick={() => signIn("google", { callbackUrl })}
        >
          Tiếp tục với Google
        </Button>

        <div className="flex justify-between pt-1 text-sm text-ink-3">
          <Link href={withCallbackUrl("/register", searchParams.get("callbackUrl"))} className="py-1 text-brand hover:underline">
            Chưa có tài khoản? Đăng ký
          </Link>
          <Link href="/" className="py-1 text-brand hover:underline">
            Về trang chủ
          </Link>
        </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title={`Đăng nhập ${BRAND_NAME}`}
      description="Vào xem ai đã nhận lời, hoặc sửa tiếp thiệp đang làm dở."
    >
      <React.Suspense fallback={<div className="text-sm text-ink-3">Đang tải...</div>}>
        <LoginFormInner />
      </React.Suspense>
    </AuthShell>
  );
}
