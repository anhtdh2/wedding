type CheckedField = {
  type: string;
  validity: Pick<ValidityState, "valueMissing" | "typeMismatch" | "tooShort" | "rangeUnderflow" | "rangeOverflow">;
  minLength: number;
  min?: string;
  max?: string;
};

/** What the browser's own bubble would say, in the words of the site. */
export function describeFieldProblem({ type, validity, minLength, min, max }: CheckedField): string {
  if (validity.valueMissing) return "Bạn điền mục này giúp nhé.";
  if (validity.typeMismatch && type === "email") return "Email chưa đúng, ví dụ minhanh@gmail.com.";
  if (validity.tooShort) return `Cần ít nhất ${minLength} ký tự.`;
  if (validity.rangeUnderflow || validity.rangeOverflow) return `Nhập số từ ${min} đến ${max}.`;
  return "Mục này chưa đúng, bạn xem lại nhé.";
}
