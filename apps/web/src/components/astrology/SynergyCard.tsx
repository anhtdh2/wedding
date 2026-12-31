import type { CoupleSynergyResult, PersonAstrologyProfile } from "@happywed/astrology";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@happywed/ui";

function PersonPanel({ label, profile }: { label: string; profile: PersonAstrologyProfile }) {
  const { zodiac, eastern } = profile;
  const { day, month, isLeap } = eastern.lunarDate;

  return (
    <div className="rounded-2xl bg-white p-5">
      <p className="text-sm text-ink-3">{label}</p>
      <p className="mt-1 font-medium">
        {zodiac.symbol} {zodiac.nameVi} (nguyên tố {zodiac.elementVi})
      </p>
      <p className="text-sm text-ink-2">
        Tuổi {eastern.canChi}, mệnh {eastern.nguHanhVi} ({eastern.napAmVi})
      </p>
      <p className="text-sm text-ink-2">
        Âm lịch: ngày {day} tháng {month}
        {isLeap ? " (nhuận)" : ""} năm {eastern.canChi}
      </p>
    </div>
  );
}

export function SynergyCard({ synergy }: { synergy: CoupleSynergyResult }) {
  return (
    <Card className="border-transparent bg-mist">
      <CardHeader>
        <CardTitle className="text-2xl headline">
          {synergy.headlineVi}
        </CardTitle>
        <CardDescription className="text-ink-2">{synergy.poeticSummaryVi}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4 sm:grid-cols-2">
        <PersonPanel label="Chú rể" profile={synergy.groom} />
        <PersonPanel label="Cô dâu" profile={synergy.bride} />
        <p className="text-sm font-medium text-brand-strong sm:col-span-2">
          {synergy.nguHanhRelationVi}
        </p>
      </CardContent>
    </Card>
  );
}
