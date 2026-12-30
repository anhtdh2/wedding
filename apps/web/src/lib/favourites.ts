import { createStoredValue } from "./stored-value";

const favourites = createStoredValue<string[]>({
  key: "thiephong:favourites",
  empty: [],
  parse: (value) =>
    Array.isArray(value) ? [...new Set(value.filter((code) => typeof code === "string"))] : null,
});

/** Theme codes in the order they were liked. */
export const useFavourites = favourites.useValue;

export function toggleFavourite(code: string): void {
  const codes = favourites.read();
  favourites.write(codes.includes(code) ? codes.filter((item) => item !== code) : [...codes, code]);
}
