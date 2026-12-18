import type {
  HTMLAttributes,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  Ref,
  TextareaHTMLAttributes,
} from "react";
import { cn } from "@/shared/lib";
import { CONTROL_CLASS, TEXTAREA_CLASS } from "./control";

export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /** Appends the red ` *` required mark. */
  required?: boolean;
}

/** Field label — Label/M/SemiBold, default text. */
export function Label({ required, className, ...rest }: LabelProps) {
  return (
    <label
      className={cn(
        "text-15 leading-[var(--leading-body)] font-semibold text-fg-default",
        required && "after:text-critical after:content-['_*']",
        className,
      )}
      {...rest}
    />
  );
}

export function Hint({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("text-12 font-light text-fg-secondary", className)} {...rest} />;
}

export function ErrorMessage({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span role="alert" className={cn("text-12 font-light text-critical", className)} {...rest} />;
}

export interface FieldProps {
  label?: ReactNode;
  /** id of the control the label points to. */
  htmlFor?: string;
  required?: boolean;
  hint?: ReactNode;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
}

/** Label, control, caption (hint) and error message stacked (guide `input/textfield`: 8px label gap, 4px caption gap). */
export function Field({ label, htmlFor, required, hint, error, className, children }: FieldProps) {
  return (
    <div className={cn("mb-4 flex flex-col gap-1 [&>label]:mb-1", className)}>
      {label ? (
        <Label htmlFor={htmlFor} required={required}>
          {label}
        </Label>
      ) : null}
      {children}
      {hint ? <Hint id={htmlFor ? `${htmlFor}-hint` : undefined}>{hint}</Hint> : null}
      {error ? <ErrorMessage id={htmlFor ? `${htmlFor}-error` : undefined}>{error}</ErrorMessage> : null}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>;
}

/** Text input — guide `input/iconfield` (h40). */
export function Input({ className, ref, ...rest }: InputProps) {
  return <input ref={ref} className={cn(CONTROL_CLASS, className)} {...rest} />;
}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>;
}

/** Textarea — guide `input/textarea` (min-h 120, vertical resize). */
export function Textarea({ className, ref, ...rest }: TextareaProps) {
  return <textarea ref={ref} className={cn(CONTROL_CLASS, TEXTAREA_CLASS, className)} {...rest} />;
}
