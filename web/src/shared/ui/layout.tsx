import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib";

export interface BrandMarkProps {
  /** White tile for the strong brand surface (login hero). */
  inverse?: boolean;
  className?: string;
}

/** `.brand-mark` — "TX" tile with the brand underline. */
export function BrandMark({ inverse, className }: BrandMarkProps) {
  return (
    <span
      className={cn(
        "size-7.5 rounded-card grid place-items-center font-bold text-12 tracking-[-0.02em] relative overflow-hidden flex-none",
        "after:content-[''] after:absolute after:left-[5px] after:right-[5px] after:bottom-1.5 after:h-[3px] after:rounded-(--radius-5) after:opacity-90",
        inverse ? "bg-surface-default text-fg-brand after:bg-action" : "bg-action text-fg-inverse after:bg-surface-default",
        className,
      )}
      aria-hidden="true"
    >
      TX
    </span>
  );
}

export type PageProps = HTMLAttributes<HTMLDivElement>;

/** `.page` — screen content container (30/36/72 padding), always the full width of the work area. */
export function Page({ className, ...rest }: PageProps) {
  return <div className={cn("pt-7.5 px-10 pb-15 upto-nav:pt-5 upto-nav:px-4 upto-nav:pb-10", className)} {...rest} />;
}

export interface PageHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** Breadcrumb or eyebrow above the title. */
  eyebrow?: ReactNode;
  /** Render the eyebrow as given (no `.crumb` wrapper), e.g. the dashboard date. */
  rawEyebrow?: boolean;
  actions?: ReactNode;
  className?: string;
}

/** `.ph` — page title row with right aligned actions. */
export function PageHeader({ title, description, eyebrow, rawEyebrow, actions, className }: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-start gap-4 mb-5 flex-wrap",
        "[&_h1]:text-24 [&_h1]:leading-[1.3] [&_h1]:m-0 [&_h1]:font-semibold [&_h1]:tracking-[-0.02em]",
        "[&_p]:mt-1 [&_p]:mx-0 [&_p]:mb-0 [&_p]:text-fg-secondary",
        className,
      )}
    >
      <div>
        {eyebrow && rawEyebrow ? eyebrow : null}
        {eyebrow && !rawEyebrow ? (
          <div className="text-13 text-fg-placeholder mb-1.5 [&_a]:no-underline [&_a:hover]:underline">{eyebrow}</div>
        ) : null}
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {actions ? <div className="ml-auto flex gap-2 flex-wrap">{actions}</div> : null}
    </div>
  );
}
