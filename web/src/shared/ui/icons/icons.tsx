import type { ReactNode, SVGProps } from "react";
import { GUIDE_ICON_PATHS, type GuideIconName } from "./guide-icons";

/** App icons the design guide has no counterpart for, drawn in the guide's style (24×24, stroke 1.5). */
const APP_PATHS = {
  req: (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M15 3v4h4M9 12h7M9 16h5" />
    </>
  ),
  review: (
    <>
      <path d="M4 20l4-1 11-11-3-3L5 16z" />
      <path d="M14 7l3 3" />
    </>
  ),
  appr: (
    <>
      <circle cx="12" cy="9" r="5" />
      <path d="M9 13l-2 8 5-3 5 3-2-8" />
    </>
  ),
  box: (
    <>
      <path d="M3 7l9-4 9 4v10l-9 4-9-4z" />
      <path d="M3 7l9 4 9-4M12 11v10" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z" />
      <path d="M10 21h4" />
    </>
  ),
  mega: (
    <>
      <path d="M3 10v4h4l7 5V5L7 10z" />
      <path d="M18 9a4 4 0 0 1 0 6" />
    </>
  ),
  folder: <path d="M3 6h7l2 2h9v11H3z" />,
  brace: (
    <path d="M8 4c-2 0-2 2-2 4s-1 4-3 4c2 0 3 2 3 4s0 4 2 4M16 4c2 0 2 2 2 4s1 4 3 4c-2 0-3 2-3 4s0 4-2 4" />
  ),
  build: <path d="M4 21V5l8-2v18M12 8h8v13M8 8v.01M8 12v.01M8 16v.01M16 12v.01M16 16v.01M2 21h20" />,
  book: (
    <>
      <path d="M4 4h6a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H4z" />
      <path d="M20 4h-4a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h5z" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
    </>
  ),
  list: <path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01" />,
  seed: (
    <>
      <ellipse cx="12" cy="6" rx="7" ry="3" />
      <path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
      <path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = GuideIconName | keyof typeof APP_PATHS;
export const ICON_NAMES = [...Object.keys(GUIDE_ICON_PATHS), ...Object.keys(APP_PATHS)] as IconName[];

const isGuideIcon = (name: IconName): name is GuideIconName => name in GUIDE_ICON_PATHS;

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "name"> {
  name: IconName;
  /** Rendered width/height attribute. Omit to size from the surrounding component CSS. */
  size?: number;
}

/** Guide icons are filled outlines; app icons are 1.5px strokes. Both inherit `currentColor`. */
export function Icon({ name, size, ...rest }: IconProps) {
  const common = { viewBox: "0 0 24 24", "aria-hidden": true, focusable: false, width: size, height: size } as const;
  if (isGuideIcon(name)) {
    return (
      <svg {...common} fill="currentColor" {...rest}>
        {GUIDE_ICON_PATHS[name].map((d, i) =>
          d.startsWith("!") ? <path key={i} fillRule="evenodd" d={d.slice(1)} /> : <path key={i} d={d} />,
        )}
      </svg>
    );
  }
  return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...rest}>
      {APP_PATHS[name]}
    </svg>
  );
}

/** Content-type glyphs (stroke 1.5). a = 알림톡, s = 문자, r = RCS, f = 자유입력형. */
const GLYPHS = {
  a: <path d="M4 5h16v11H9l-5 4z" />,
  s: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <path d="M3 8l9 6 9-6" />
    </>
  ),
  r: (
    <>
      <rect x="3" y="5" width="8" height="14" rx="1.5" />
      <rect x="13" y="5" width="8" height="14" rx="1.5" />
    </>
  ),
  f: (
    <>
      <path d="M6 3h9l4 4v14H6z" />
      <path d="M15 3v4h4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type TypeGlyphName = keyof typeof GLYPHS;

export interface TypeGlyphProps extends SVGProps<SVGSVGElement> {
  glyph: TypeGlyphName;
}

export function TypeGlyph({ glyph, ...rest }: TypeGlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {GLYPHS[glyph]}
    </svg>
  );
}

/** Empty-state illustration (document + magnifier), drawn with theme tokens. */
export function EmptyArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 72" fill="none" aria-hidden="true" focusable="false">
      <rect x="18" y="10" width="62" height="50" rx="6" fill="var(--surface-default)" stroke="var(--border-muted)" />
      <path d="M28 24h34M28 33h26M28 42h30" stroke="var(--border-muted)" strokeWidth="3" strokeLinecap="round" />
      <path d="M28 33h26" stroke="var(--surface-brand-subtle)" strokeWidth="7" strokeLinecap="round" />
      <circle cx="86" cy="46" r="14" fill="var(--surface-default)" stroke="var(--action)" strokeWidth="2.5" />
      <path d="M96 56l8 8" stroke="var(--action)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
