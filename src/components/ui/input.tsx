import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";

/* Input — 48px min height, label above, radius-tile-md, error contract:
   aria-invalid + aria-describedby → error text with id `${id}-error`.      */

export function Input({
  id,
  label,
  hint,
  error,
  className = "",
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label?: string;
  hint?: string;
  error?: string;
}) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-ink-soft">
          {label}
          {"required" in rest === false || !rest.required ? <span aria-hidden> (optional)</span> : null}
        </label>
      )}
      <input
        id={id}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
        className={`h-12 w-full cursor-text rounded-tile-md border border-line bg-card px-4 text-ink placeholder:text-ink-faint focus-visible:border-accent focus-visible:outline-hidden ${error ? "border-danger" : ""} ${className}`}
        {...rest}
      />
      {hint && !error && (
        <p id={`${id}-hint`} className="text-2xs text-ink-faint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function FieldWrapper({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`flex flex-col gap-1.5 ${className}`}>{children}</div>;
}

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & { id: string; label?: string; error?: string }
>(function Textarea({ id, label, error, className = "", ...rest }, ref) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-ink-soft">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`min-h-24 w-full rounded-tile-md border border-line bg-card px-4 py-3 text-ink placeholder:text-ink-faint ${error ? "border-danger" : ""} ${className}`}
        {...rest}
      />
      {error && (
        <p id={`${id}-error`} className="text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
});
