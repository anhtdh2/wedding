"use client";

import * as React from "react";
import { describeFieldProblem } from "@/lib/field-problem";

const FormErrors = React.createContext<Record<string, string>>({});

/**
 * A form that checks `required`, `type`, `minLength`, `min` and `max` itself, and says what is wrong under the
 * field in Vietnamese. `onSubmit` runs only when everything is filled in. Fields need an id.
 */
export function Form({ onSubmit, onInput, ...props }: React.ComponentProps<"form">) {
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    const fields = [...event.currentTarget.elements].filter(
      (element): element is HTMLInputElement | HTMLTextAreaElement =>
        element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement,
    );
    const invalid = fields.filter((field) => field.willValidate && !field.validity.valid);
    setErrors(Object.fromEntries(invalid.map((field) => [field.id, describeFieldProblem(field)])));
    if (invalid.length > 0) {
      event.preventDefault();
      invalid[0]!.focus();
      return;
    }
    onSubmit?.(event);
  }

  return (
    <FormErrors value={errors}>
      <form
        noValidate
        onSubmit={handleSubmit}
        onInput={(event) => {
          const { id } = event.target as HTMLElement;
          if (errors[id]) setErrors(Object.fromEntries(Object.entries(errors).filter(([field]) => field !== id)));
          onInput?.(event);
        }}
        {...props}
      />
    </FormErrors>
  );
}

/** Attributes for a field of a `Form`, and the note that goes under it. */
export function useFieldError(givenId?: string) {
  const ownId = React.useId();
  const id = givenId ?? ownId;
  const error = React.useContext(FormErrors)[id];
  return {
    field: {
      id,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id}-error` : undefined,
    },
    note: error && (
      <span id={`${id}-error`} className="mt-1.5 block text-xs font-normal text-red-700">
        {error}
      </span>
    ),
  };
}
