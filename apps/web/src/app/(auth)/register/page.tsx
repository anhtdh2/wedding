"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@happywed/ui";
import { AuthField } from "@/components/auth/AuthField";
import { Form } from "@/components/shared/Form";
import { AuthShell } from "@/components/auth/AuthShell";
import { LegalConsent } from "@/components/shared/LegalConsent";
import { withCallbackUrl } from "@/lib/auth-links";
import { sanitizeCallbackUrl } from "@/lib/validation";

function RegisterForm() {
  const router = useRouter();
  const callbackUrl = useSearchParams().get("callbackUrl");
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Mật khẩu phải có ít nhất 8 ký tự.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Hai lần nhập mật khẩu chưa giống nhau.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim() || undefined,
          password,
        }),
      });
      const json = (await response.json()) as {
        success: boolean;
        error?: { message: string };
      };

      if (!response.ok || !json.success) {
        setError(json.error?.message ?? "Chưa tạo được tài khoản. Bạn thử lại nhé.");
        return;
      }

      const loginResult = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (loginResult && !loginResult.error) {
        router.push(sanitizeCallbackUrl(callbackUrl));
        router.refresh();
      } else {
        router.push(withCallbackUrl("/login", callbackUrl));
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
            label="Tên của bạn"
              id="reg-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Minh Anh"
          />

          <AuthField
            label="Email"
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
          />

          <AuthField
            label="Số điện thoại (không bắt buộc)"
              id="reg-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="09xx xxx xxx"
          />

          <AuthField
            label="Mật khẩu (tối thiểu 8 ký tự)"
              id="reg-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
          />

          <AuthField
            label="Nhập lại mật khẩu"
              id="reg-confirm"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
          />

          {error && (
            <p className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          )}

          <Button type="submit" size="lg" disabled={loading} className="w-full">
            {loading ? "Đang tạo tài khoản..." : "Đăng ký miễn phí"}
          </Button>
          <LegalConsent action="Đăng ký" />
        </Form>

        <div className="flex justify-between pt-1 text-sm text-ink-3">
          <Link href={withCallbackUrl("/login", callbackUrl)} className="py-1 text-brand hover:underline">
            Đã có tài khoản? Đăng nhập
          </Link>
          <Link href="/" className="py-1 text-brand hover:underline">
            Về trang chủ
          </Link>
        </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <AuthShell
      title="Tạo tài khoản"
      description="Làm thiệp nháp miễn phí, khi nào ưng mới cần trả tiền để gửi khách."
    >
      <React.Suspense fallback={<div className="text-sm text-ink-3">Đang tải...</div>}>
        <RegisterForm />
      </React.Suspense>
    </AuthShell>
  );
}
