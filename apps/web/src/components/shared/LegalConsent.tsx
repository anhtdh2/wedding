const LINK_CLASSES = "underline hover:text-stone-900";

/** Opens the pages in a new tab, so a form being filled in is not lost. */
export function LegalConsent({ action }: { action: string }) {
  return (
    <p className="text-xs leading-relaxed text-stone-600">
      {action} nghĩa là bạn đồng ý với{" "}
      <a href="/terms" target="_blank" rel="noreferrer" className={LINK_CLASSES}>
        Điều khoản sử dụng
      </a>{" "}
      và{" "}
      <a href="/privacy" target="_blank" rel="noreferrer" className={LINK_CLASSES}>
        Chính sách bảo mật
      </a>
      .
    </p>
  );
}
