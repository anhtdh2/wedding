"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

export default function RegisterPage() {
  const router = useRouter();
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
      setError("Mật khẩu xác nhận không khớp.");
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
        setError(json.error?.message ?? "Không thể đăng ký tài khoản.");
        return;
      }

      const loginResult = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (loginResult && !loginResult.error) {
        router.push("/dashboard");
        router.refresh();
      } else {
        router.push("/login");
      }
    } catch {
      setError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-[100dvh] items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl font-light [font-family:var(--font-display-serif)]">
            Tạo tài khoản Cặp đôi
          </CardTitle>
          <CardDescription>
            Khởi tạo bản nháp thiệp cưới High-Art miễn phí và quản lý khách mời tập trung.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSubmit} className="space-y-3 text-sm">
            <div>
              <label htmlFor="reg-name" className="mb-1 block font-medium text-stone-700">
                Họ và tên
              </label>
              <input
                id="reg-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Minh Anh & Tuấn Kiệt"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
              />
            </div>

            <div>
              <label htmlFor="reg-email" className="mb-1 block font-medium text-stone-700">
                Email
              </label>
              <input
                id="reg-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ban@example.com"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
              />
            </div>

            <div>
              <label htmlFor="reg-phone" className="mb-1 block font-medium text-stone-700">
                Số điện thoại (tùy chọn)
              </label>
              <input
                id="reg-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="09xx xxx xxx"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
              />
            </div>

            <div>
              <label htmlFor="reg-password" className="mb-1 block font-medium text-stone-700">
                Mật khẩu (tối thiểu 8 ký tự)
              </label>
              <input
                id="reg-password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
              />
            </div>

            <div>
              <label htmlFor="reg-confirm" className="mb-1 block font-medium text-stone-700">
                Xác nhận mật khẩu
              </label>
              <input
                id="reg-confirm"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 outline-none focus:border-stone-900"
              />
            </div>

            {error && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
            )}

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? "Đang tạo tài khoản..." : "Đăng ký miễn phí"}
            </Button>
          </form>

          <div className="flex justify-between pt-2 text-xs text-stone-500">
            <Link href="/login" className="underline hover:text-stone-900">
              Đã có tài khoản? Đăng nhập
            </Link>
            <Link href="/" className="underline hover:text-stone-900">
              Về trang chủ
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
