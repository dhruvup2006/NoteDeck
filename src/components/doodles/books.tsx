import type { DoodleProps } from "./DoodleDefs";

export function BookStackDoodle({
  className = "",
  size = 180,
  accent = true,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 200 180"
      fill="none"
      className={`pointer-events-none shrink-0 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)", ...style }}
    >
      <g
        filter="url(#doodle-wobble)"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Bottom thick book */}
        <path
          vectorEffect="non-scaling-stroke"
          d="M22 122h146c5 0 8 4 8 9v18c0 5-3 9-8 9H22c-6 0-10-5-10-18s4-18 10-18z"
        />
        <path vectorEffect="non-scaling-stroke" d="M30 122v36" />
        <path vectorEffect="non-scaling-stroke" d="M42 134h118" />
        <path vectorEffect="non-scaling-stroke" d="M42 146h112" />

        {/* Middle book */}
        <path
          vectorEffect="non-scaling-stroke"
          d="M34 86h134c5 0 8 4 8 8v18c0 5-3 9-8 9H34c-6 0-10-4-10-17s4-18 10-18z"
        />
        <path vectorEffect="non-scaling-stroke" d="M44 86v35" />
        <path vectorEffect="non-scaling-stroke" d="M56 102h100" />

        {/* Top book */}
        <path
          vectorEffect="non-scaling-stroke"
          d="M26 52h130c5 0 8 4 8 8v16c0 5-3 9-8 9H26c-6 0-9-4-9-16s3-17 9-17z"
        />
        <path vectorEffect="non-scaling-stroke" d="M36 52v33" />
        <path vectorEffect="non-scaling-stroke" d="M48 67h94" />

        {/* Bookmark ribbon peeking out */}
        {accent && (
          <path
            vectorEffect="non-scaling-stroke"
            d="M132 52v-14l9 6 9-6v14"
            stroke="var(--doodle-accent)"
          />
        )}
      </g>
    </svg>
  );
}

export function OpenBookDoodle({
  className = "",
  size = 110,
  accent = true,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size * 0.75}
      viewBox="0 0 120 90"
      fill="none"
      className={`pointer-events-none shrink-0 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)", ...style }}
    >
      <g
        filter="url(#doodle-wobble)"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M60 22c-14-8-32-9-46-3v54c14-5 32-4 46 4"
        />
        <path
          vectorEffect="non-scaling-stroke"
          d="M60 22c14-8 32-9 46-3v54c-14-5-32-4-46 4"
        />
        <path vectorEffect="non-scaling-stroke" d="M60 22v55" />

        {/* Left page squiggle lines */}
        <path vectorEffect="non-scaling-stroke" d="M22 33c7-2 15 1 26-1" />
        <path vectorEffect="non-scaling-stroke" d="M22 44c9 1 16-2 27 0" />
        <path vectorEffect="non-scaling-stroke" d="M22 55c8-1 14 2 22 0" />

        {/* Right page squiggle lines */}
        <path vectorEffect="non-scaling-stroke" d="M70 33c9 1 16-2 26 0" />
        <path
          vectorEffect="non-scaling-stroke"
          d="M70 44c8-2 15 1 25-1"
          stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        />
        <path vectorEffect="non-scaling-stroke" d="M70 55c7 1 13-1 20 0" />
      </g>
    </svg>
  );
}

export function BookmarkRibbonDoodle({
  className = "",
  size = 56,
  accent = true,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`pointer-events-none shrink-0 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)", ...style }}
    >
      <g
        filter="url(#doodle-wobble)"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M21 10h22v44l-11-9-11 9V10z"
          stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        />
        <path vectorEffect="non-scaling-stroke" d="M26 18h12" />
      </g>
    </svg>
  );
}

export function StickyNoteDoodle({
  className = "",
  size = 72,
  accent = true,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 72 72"
      fill="none"
      className={`pointer-events-none shrink-0 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)", ...style }}
    >
      <g
        filter="url(#doodle-wobble)"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M12 12h48v34L46 60H12V12z"
        />
        <path vectorEffect="non-scaling-stroke" d="M46 60V46h14" />
        <path
          vectorEffect="non-scaling-stroke"
          d="M24 35l7 7 15-16"
          stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        />
      </g>
    </svg>
  );
}

export function HighlighterDoodle({
  className = "",
  size = 72,
  accent = true,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 72 72"
      fill="none"
      className={`pointer-events-none shrink-0 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)", ...style }}
    >
      <g
        filter="url(#doodle-wobble)"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M44 12l16 16-28 28-14 2 2-14 24-32z"
        />
        <path vectorEffect="non-scaling-stroke" d="M20 44l10 10" />
        <path
          vectorEffect="non-scaling-stroke"
          d="M14 60c14-1 28 1 42-1"
          stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        />
      </g>
    </svg>
  );
}
