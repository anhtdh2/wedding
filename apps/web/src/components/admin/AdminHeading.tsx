export function AdminHeading({
  title,
  description,
}: {
  title: string;
  description?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      <h1 className="text-3xl font-light [font-family:var(--font-display-serif)]">{title}</h1>
      {description && <p className="mt-1 text-sm text-stone-600">{description}</p>}
    </div>
  );
}
