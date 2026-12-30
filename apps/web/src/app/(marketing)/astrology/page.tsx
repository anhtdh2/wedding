"use client";

import * as React from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import type { CoupleSynergyResult, ScoredThemeRecommendation } from "@happywed/astrology";
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

interface AnalyzeResponse {
  success: boolean;
  data?: {
    synergy: CoupleSynergyResult;
    recommendedThemes: ScoredThemeRecommendation[];
  };
  error?: { message: string };
}

export default function AstrologyPage() {
  const [groomDob, setGroomDob] = React.useState("1996-08-10");
  const [brideDob, setBrideDob] = React.useState("1998-03-05");
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<AnalyzeResponse["data"] | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  async function handleAnalyze(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/v1/astrology/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groomDob, brideDob }),
      });
      const json = (await res.json()) as AnalyzeResponse;
      if (!res.ok || !json.success || !json.data) {
        setError(json.error?.message ?? "Không thể phân tích ngày sinh.");
      } else {
        setResult(json.data);
      }
    } catch {
      setError("Lỗi kết nối máy chủ.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <Badge variant="accent">Astrology &amp; Ngũ Hành Engine</Badge>
          <h1 className="mt-3 text-4xl font-light [font-family:var(--font-display-serif)]">
            Gợi Ý Concept Theo Cung &amp; Mệnh
          </h1>
          <p className="mt-2 text-sm text-stone-600">
            Nhập ngày sinh Dương lịch của Cô dâu &amp; Chú rể để tính 12 Cung Hoàng Đạo, 4 Nguyên
            tố, Can Chi Âm lịch và Mệnh Ngũ Hành.
          </p>
        </div>
        <Button variant="outline" size="sm" asChild>
          <Link href="/">Về trang chủ</Link>
        </Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleAnalyze} className="grid gap-4 sm:grid-cols-3 sm:items-end">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Ngày sinh Chú rể (Dương lịch)</label>
              <input
                type="date"
                required
                value={groomDob}
                onChange={(e) => setGroomDob(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">Ngày sinh Cô dâu (Dương lịch)</label>
              <input
                type="date"
                required
                value={brideDob}
                onChange={(e) => setBrideDob(e.target.value)}
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <Button type="submit" disabled={loading}>
              <Sparkles className="h-4 w-4" />
              {loading ? "Đang phân tích..." : "Phân tích & Gợi ý mẫu"}
            </Button>
          </form>
          {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
        </CardContent>
      </Card>

      {result && (
        <div className="mt-8 space-y-6">
          <Card className="border-amber-200 bg-amber-50/40">
            <CardHeader>
              <CardTitle className="text-2xl font-light [font-family:var(--font-display-serif)]">
                {result.synergy.headlineVi}
              </CardTitle>
              <CardDescription className="text-stone-700">
                {result.synergy.poeticSummaryVi}
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Chú rể</p>
                <p className="mt-1 font-medium">
                  {result.synergy.groom.zodiac.symbol} {result.synergy.groom.zodiac.nameVi} (Nguyên tố{" "}
                  {result.synergy.groom.zodiac.elementVi})
                </p>
                <p className="text-sm text-stone-600">
                  Tuổi {result.synergy.groom.eastern.canChi} • Mệnh{" "}
                  {result.synergy.groom.eastern.nguHanhVi} ({result.synergy.groom.eastern.napAmVi})
                </p>
              </div>
              <div className="rounded-xl bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">Cô dâu</p>
                <p className="mt-1 font-medium">
                  {result.synergy.bride.zodiac.symbol} {result.synergy.bride.zodiac.nameVi} (Nguyên tố{" "}
                  {result.synergy.bride.zodiac.elementVi})
                </p>
                <p className="text-sm text-stone-600">
                  Tuổi {result.synergy.bride.eastern.canChi} • Mệnh{" "}
                  {result.synergy.bride.eastern.nguHanhVi} ({result.synergy.bride.eastern.napAmVi})
                </p>
              </div>
              <p className="text-sm font-medium text-amber-900 sm:col-span-2">
                Ngũ hành giao hòa: {result.synergy.nguHanhRelationVi}
              </p>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            {result.recommendedThemes.map((item) => (
              <Card key={item.theme.code}>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={item.isRecommended ? "accent" : "outline"}>
                      {item.badgeLabel ?? `Độ phù hợp ${item.matchScore}%`}
                    </Badge>
                    <span className="text-xs font-semibold text-stone-500">{item.matchScore}/100</span>
                  </div>
                  <CardTitle className="mt-2">{item.theme.name}</CardTitle>
                  <CardDescription>
                    {item.matchReasons.join(" • ") || "Thiết kế High-Art chọn lọc"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-stone-500">
                    Tier: {item.theme.tier}
                  </span>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/builder/demo?theme=${encodeURIComponent(item.theme.code)}`}>
                      Dùng mẫu này
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
