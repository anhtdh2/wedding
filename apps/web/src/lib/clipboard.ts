/** Copies text; throws when the browser allows neither way of doing it. */
export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Browsers inside apps such as Zalo often block the clipboard API but still allow this
    if (!copyWithSelection(text)) throw new Error("Clipboard is not available");
  }
}

function copyWithSelection(text: string): boolean {
  const previousFocus = document.activeElement;
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.cssText = "position:fixed;top:0;opacity:0";
  document.body.append(field);
  field.select();
  try {
    return document.execCommand("copy");
  } finally {
    field.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  }
}
