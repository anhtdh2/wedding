import { Button } from "@happywed/ui";

/** Loads the next page of a long list, saying how much is left. */
export function ShowMoreButton({
  remaining,
  onClick,
}: {
  remaining: number;
  onClick: () => void;
}) {
  if (remaining === 0) return null;
  return (
    <div className="mt-12 text-center">
      <Button type="button" variant="outline" size="lg" onClick={onClick}>
        Xem thêm mẫu
      </Button>
      <p className="mt-3 text-sm text-stone-500">Còn {remaining} mẫu nữa</p>
    </div>
  );
}
