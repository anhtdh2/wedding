import type { CoupleSynergyResult, PersonAstrologyProfile } from "@happywed/astrology";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

function PersonPanel({ label, profile }: { label: string; profile: PersonAstrologyProfile }) {
  const { zodiac, eastern } = profile;
  const { day, month, isLeap } = eastern.lunarDate;

  return (
    <div className="rounded-xl bg-white p-4">
      <p className="text-xs font-semibold text-stone-500">{label}</p>
      <p className="mt-1 font-medium">
        {zodiac.symbol} {zodiac.nameVi} (Nguyên tố {zodiac.elementVi})
      </p>
      <p className="text-sm text-stone-600">
        Tuổi {eastern.canChi} • Mệnh {eastern.nguHanhVi} ({eastern.napAmVi})
      </p>
      <p className="text-sm text-stone-600">
        Âm lịch: ngày {day} tháng {month}
        {isLeap ? " (nhuận)" : ""} năm {eastern.canChi}
      </p>
    </div>
  );
}

export function SynergyCard({ synergy }: { synergy: CoupleSynergyResult }) {
  return (
    <Card className="border-amber-200 bg-amber-50/40">
      <CardHeader>
        <CardTitle className="text-2xl font-light [font-family:var(--font-display-serif)]">
          {synergy.headlineVi}
        </CardTitle>
        <CardDescription className="text-stone-700">{synergy.poeticSummaryVi}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <PersonPanel label="Chú rể" profile={synergy.groom} />
        <PersonPanel label="Cô dâu" profile={synergy.bride} />
        <p className="text-sm font-medium text-amber-900 sm:col-span-2">
          Ngũ hành giao hòa: {synergy.nguHanhRelationVi}
        </p>
      </CardContent>
    </Card>
  );
}
