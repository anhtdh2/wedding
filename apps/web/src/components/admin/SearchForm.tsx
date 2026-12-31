import { Search } from "lucide-react";
import { Button } from "@happywed/ui";

/** Searches by reloading the page with `?q=`, so a result can be bookmarked or shared. */
export function SearchForm({
  placeholder,
  defaultValue,
  hiddenFields = {},
}: {
  placeholder: string;
  defaultValue: string;
  /** Other parts of the query string to keep. */
  hiddenFields?: Record<string, string | undefined>;
}) {
  return (
    <form role="search" className="flex gap-2">
      {Object.entries(hiddenFields).map(
        ([name, value]) => value && <input key={name} type="hidden" name={name} value={value} />,
      )}
      <input
        type="search"
        name="q"
        aria-label={placeholder}
        placeholder={placeholder}
        defaultValue={defaultValue}
        className="h-10 min-w-0 flex-1 rounded-full border border-line-strong bg-white px-4 text-sm outline-none focus:border-brand focus:ring-4 focus:ring-brand/12 sm:max-w-md"
      />
      <Button type="submit" variant="outline">
        <Search className="h-4 w-4" /> Tìm
      </Button>
    </form>
  );
}
