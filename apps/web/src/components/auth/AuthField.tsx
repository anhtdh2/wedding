"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { useFieldError } from "@/components/shared/Form";

/** A field of the login and register forms. A password can be shown while it is typed. */
export function AuthField({ label, id, type = "text", ...inputProps }: React.ComponentProps<"input"> & { label: string }) {
  const { field, note } = useFieldError(id);
  const [isShown, setIsShown] = React.useState(false);
  const isPassword = type === "password";
  return (
    <div>
      <label htmlFor={field.id} className="mb-2 block text-[0.9375rem] font-medium">
        {label}
      </label>
      <div className="relative">
        <input
          type={isPassword && isShown ? "text" : type}
          className="h-13 w-full rounded-2xl border border-line-strong bg-white px-4 text-base outline-none transition-shadow placeholder:text-ink-4 focus:border-brand focus:ring-4 focus:ring-brand/12 aria-invalid:border-red-600"
          style={isPassword ? { paddingRight: "3.25rem" } : undefined}
          {...field}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={isShown ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            onClick={() => setIsShown((prev) => !prev)}
            className="absolute inset-y-1 right-1 flex w-11 items-center justify-center rounded-xl text-ink-3 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-brand"
          >
            {isShown ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        )}
      </div>
      {note}
    </div>
  );
}
