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
      <Card className="border-stone-900 bg-stone-900 p-5 text-stone-50">
        <p className="text-sm text-stone-300">Tổng suất dự kiến chốt bàn</p>
        <p className="mt-1 text-5xl font-light tabular-nums">{stats.expectedSeatsTotal}</p>
        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-stone-700 pt-3 text-sm">
          <div>
            <dt className="text-stone-300">Tiệc Nhà Trai</dt>
            <dd className="text-xl tabular-nums">{stats.expectedSeatsGroom}</dd>
          </div>
          <div>
            <dt className="text-stone-300">Tiệc Nhà Gái</dt>
            <dd className="text-xl tabular-nums">{stats.expectedSeatsBride}</dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-stone-300">
          Khách dự cả hai tiệc được tính một suất ở mỗi bên, nên hai bên cộng lại có thể lớn hơn tổng.
        </p>
      </Card>

      <Card className="p-5">
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
          {counts.map((item) => (
            <div key={item.label}>
              <dt className="text-sm text-stone-600">{item.label}</dt>
              <dd className="text-3xl font-light tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 border-t border-stone-100 pt-3 text-sm text-stone-600">
          <strong className="font-semibold text-stone-900 tabular-nums">
            {stats.dietaryNotesCount}
          </strong>{" "}
          khách có ghi chú ăn chay, dị ứng hoặc yêu cầu khác
        </p>
      </Card>
    </div>
  );
}
