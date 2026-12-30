import { hasChoices, parseDesignDraft, type DesignChoices, type DesignDraft } from "./design-choices";
import { createStoredValue } from "./stored-value";

/** The mix made in the quick preview, carried through sign-in to the new invitation. */
export const designDraft = createStoredValue<DesignDraft | null>({
  key: "thiephong:design",
  empty: null,
  parse: parseDesignDraft,
});

/** Remembers the mix of the theme a couple goes on with; a theme left as it is clears an older mix. */
export function saveDesignDraft(themeCode: string, choices: DesignChoices): void {
  designDraft.write(hasChoices(choices) ? { ...choices, themeCode } : null);
}
