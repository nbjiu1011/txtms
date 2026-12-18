/**
 * Shared surface of the form controls — design guide `input/iconfield` (h40, muted fill, square corners).
 *
 * States: default border-subtle · hover border-emphasis · focus border-strong · error critical ·
 * disabled text-disabled. Inputs, selects and textareas on one row share this box. Tailwind preflight is
 * not loaded, so the browser chrome of `<button>` (used by the select trigger) is reset explicitly.
 */
export const CONTROL_CLASS =
  "w-full min-h-10 rounded-0 border border-line-subtle bg-surface-muted px-5 py-2 text-left " +
  "text-15 leading-[var(--leading-body)] font-medium text-fg-default " +
  "hover:border-line-emphasis focus:border-line-strong focus:outline-none " +
  "aria-invalid:border-critical disabled:cursor-not-allowed disabled:text-fg-disabled disabled:hover:border-line-subtle";

/** Textarea additions (`input/textarea`): vertical resize, taller, 14px vertical padding; read-only reads as secondary. */
export const TEXTAREA_CLASS = "resize-y min-h-[120px] py-3.5 read-only:text-fg-secondary";
