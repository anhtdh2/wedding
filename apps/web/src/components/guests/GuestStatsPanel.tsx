import { Card } from "@happywed/ui";
import type { GuestStats } from "@/lib/guests";

export function GuestStatsPanel({ stats }: { stats: GuestStats }) {
  const counts = [
    { label: "Tổng khách mời", value: stats.totalInvited },
    { label: "Đã mở thiệp", value: stats.openedCount },
    { label: "Xác nhận đi", value: stats.attendingCount },
    { label: "Không đi", value: stats.notAttendingCount },
    { label: "Chưa chắc", value: stats.maybeCount },
    { label: "Chưa phản hồi", value: stats.pendingCount },
  ];

  return (
    <div className="grid gap-3 lg:grid-cols-[1fr_1.6fr]">
      <Card className="border-transparent bg-ink p-7 text-white">
        <p className="text-sm text-white/70">Tổng suất dự kiến chốt bàn</p>
        <p className="mt-2 text-7xl font-semibold tracking-[-0.05em] tabular-nums">{stats.expectedSeatsTotal}</p>
        <dl className="mt-6 grid grid-cols-2 gap-3 border-t border-white/20 pt-4 text-sm">
          <div>
            <dt className="text-white/70">Tiệc Nhà Trai</dt>
            <dd className="text-2xl font-semibold tabular-nums">{stats.expectedSeatsGroom}</dd>
          </div>
          <div>
            <dt className="text-white/70">Tiệc Nhà Gái</dt>
            <dd className="text-2xl font-semibold tabular-nums">{stats.expectedSeatsBride}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-white/70">
          Khách dự cả hai tiệc được tính một suất ở mỗi bên, nên hai bên cộng lại có thể lớn hơn tổng.
        </p>
      </Card>

      <Card className="border-transparent p-7">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
          {counts.map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-ink-3">{item.label}</dt>
              <dd className="text-3xl font-semibold tracking-[-0.03em] tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 border-t border-line pt-3 text-sm text-ink-2">
          <strong className="font-semibold text-ink tabular-nums">
            {stats.dietaryNotesCount}
          </strong>{" "}
          khách có ghi chú ăn chay, dị ứng hoặc yêu cầu khác
        </p>
      </Card>
    </div>
  );
}
