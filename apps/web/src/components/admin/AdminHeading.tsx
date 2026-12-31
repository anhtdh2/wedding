export function AdminHeading({
  title,
  description,
}: {
  title: string;
  description?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      <h1 className="headline text-3xl tracking-[-0.035em] sm:text-4xl">{title}</h1>
      {description && <p className="mt-2 text-ink-3">{description}</p>}
    </div>
  );
}
