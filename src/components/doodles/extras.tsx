import type { DoodleProps } from "./DoodleDefs";

export function DashedArrowDoodle({
  className = "",
  size = 110,
  accent = true,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size * 0.65}
      viewBox="0 0 120 78"
      fill="none"
      className={`pointer-events-none shrink-0 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)", ...style }}
    >
      <g
        filter="url(#doodle-wobble)"
        stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          vectorEffect="non-scaling-stroke"
          strokeDasharray="6 6"
          d="M108 14C82 14 58 24 44 42 36 52 24 58 14 60"
        />
        <path vectorEffect="non-scaling-stroke" d="M23 51l-10 9 12 6" />
      </g>
    </svg>
  );
}

export function StarDoodle({
  className = "",
  size = 44,
  accent = true,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={`pointer-events-none shrink-0 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)", ...style }}
    >
      <g
        filter="url(#doodle-wobble)"
        stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M24 8l4 11 11 1-8 7 3 11-10-6-10 6 3-11-8-7 11-1 4-11z"
        />
        <circle vectorEffect="non-scaling-stroke" cx="40" cy="11" r="1" />
        <circle vectorEffect="non-scaling-stroke" cx="9" cy="37" r="1" />
      </g>
    </svg>
  );
}

export function WavyUnderlineDoodle({
  className = "",
  size = 140,
  accent = true,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={16}
      viewBox="0 0 140 16"
      fill="none"
      className={`pointer-events-none shrink-0 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)", ...style }}
    >
      <g
        filter="url(#doodle-wobble)"
        stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M4 9c12-5 22 5 34 0s22-5 34 0 22 5 34 0 20-4 30 0"
        />
      </g>
    </svg>
  );
}

export function WavyDividerDoodle({
  className = "",
  accent = true,
}: {
  className?: string;
  accent?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex items-center justify-center gap-3 py-2 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)" }}
    >
      <svg
        width="100%"
        height="20"
        viewBox="0 0 600 20"
        preserveAspectRatio="none"
        fill="none"
        className="max-w-xs opacity-50 sm:max-w-sm"
      >
        <g
          filter="url(#doodle-wobble)"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          <path
            vectorEffect="non-scaling-stroke"
            d="M4 10c24-5 48 5 72 0s48-5 72 0 48 5 72 0 48-5 72 0 48 5 72 0 48-5 72 0 48 5 72 0 48-5 88 0"
          />
        </g>
      </svg>

      <StarDoodle size={24} accent={accent} style={{ transform: "rotate(-6deg)" }} />

      <svg
        width="100%"
        height="20"
        viewBox="0 0 600 20"
        preserveAspectRatio="none"
        fill="none"
        className="max-w-xs opacity-50 sm:max-w-sm"
      >
        <g
          filter="url(#doodle-wobble)"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
        >
          <path
            vectorEffect="non-scaling-stroke"
            d="M4 10c24 5 48-5 72 0s48 5 72 0 48-5 72 0 48 5 72 0 48-5 72 0 48 5 72 0 48-5 72 0 48 5 88 0"
          />
        </g>
      </svg>
    </div>
  );
}

export function CrossMarkDoodle({
  className = "",
  size = 24,
  accent = false,
  variant = "x",
  style,
}: DoodleProps & { variant?: "x" | "+" }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={`pointer-events-none shrink-0 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)", ...style }}
    >
      <g
        filter="url(#doodle-wobble)"
        stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        strokeWidth={2}
        strokeLinecap="round"
      >
        {variant === "+" ? (
          <>
            <path vectorEffect="non-scaling-stroke" d="M12 5v14" />
            <path vectorEffect="non-scaling-stroke" d="M5 12h14" />
          </>
        ) : (
          <>
            <path vectorEffect="non-scaling-stroke" d="M6 6l12 12" />
            <path vectorEffect="non-scaling-stroke" d="M18 6L6 18" />
          </>
        )}
      </g>
    </svg>
  );
}

export function HandCircleDoodle({
  className = "",
  size = 120,
  accent = true,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size * 0.45}
      viewBox="0 0 120 54"
      fill="none"
      className={`pointer-events-none shrink-0 ${className}`.trim()}
      style={{ color: "var(--doodle-stroke)", ...style }}
    >
      <g
        filter="url(#doodle-wobble)"
        stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M18 28C16 14 44 7 72 9c25 2 41 11 39 22-2 11-26 17-56 16-26-1-44-10-41-21"
        />
      </g>
    </svg>
  );
}
