import type { DoodleProps } from "./DoodleDefs";

export function PencilDoodle({
  className = "",
  size = 96,
  accent = true,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 96 96"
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
          d="M18 78l6-18L68 16l12 12-44 44-18 6z"
        />
        <path vectorEffect="non-scaling-stroke" d="M24 60l12 12" />
        <path vectorEffect="non-scaling-stroke" d="M61 23l12 12" />
        {accent && (
          <path
            vectorEffect="non-scaling-stroke"
            d="M18 78l4-3-1-1-3 4z"
            stroke="var(--doodle-accent)"
          />
        )}
      </g>
    </svg>
  );
}

export function FountainPenDoodle({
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
        <path vectorEffect="non-scaling-stroke" d="M16 56l7-20 18-18 13 13-18 18-20 7z" />
        <path vectorEffect="non-scaling-stroke" d="M16 56l11-11" />
        <circle
          vectorEffect="non-scaling-stroke"
          cx="29"
          cy="43"
          r="2"
          stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        />
        <path vectorEffect="non-scaling-stroke" d="M37 22l13 13" />
      </g>
    </svg>
  );
}

export function RulerDoodle({
  className = "",
  size = 96,
  accent = false,
  style,
}: DoodleProps) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size * 0.42}
      viewBox="0 0 120 50"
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
        <rect
          vectorEffect="non-scaling-stroke"
          x="8"
          y="12"
          width="104"
          height="26"
          rx="3"
        />
        <path vectorEffect="non-scaling-stroke" d="M22 12v10" />
        <path vectorEffect="non-scaling-stroke" d="M34 12v6" />
        <path vectorEffect="non-scaling-stroke" d="M46 12v10" />
        <path vectorEffect="non-scaling-stroke" d="M58 12v6" />
        <path
          vectorEffect="non-scaling-stroke"
          d="M70 12v10"
          stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        />
        <path vectorEffect="non-scaling-stroke" d="M82 12v6" />
        <path vectorEffect="non-scaling-stroke" d="M94 12v10" />
      </g>
    </svg>
  );
}

export function PaperclipDoodle({
  className = "",
  size = 52,
  accent = false,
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
        stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path
          vectorEffect="non-scaling-stroke"
          d="M42 20v22a10 10 0 0 1-20 0V18a7 7 0 0 1 14 0v22a3.5 3.5 0 0 1-7 0V22"
        />
      </g>
    </svg>
  );
}

export function ScissorsDoodle({
  className = "",
  size = 64,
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
        <circle vectorEffect="non-scaling-stroke" cx="18" cy="20" r="7" />
        <circle vectorEffect="non-scaling-stroke" cx="18" cy="44" r="7" />
        <path vectorEffect="non-scaling-stroke" d="M24 23l28 19" />
        <path vectorEffect="non-scaling-stroke" d="M24 41l28-19" />
        {accent && (
          <circle
            vectorEffect="non-scaling-stroke"
            cx="35"
            cy="32"
            r="1.5"
            stroke="var(--doodle-accent)"
          />
        )}
      </g>
    </svg>
  );
}

export function BinderDoodle({
  className = "",
  size = 64,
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
        <rect
          vectorEffect="non-scaling-stroke"
          x="16"
          y="10"
          width="36"
          height="44"
          rx="3"
        />
        <path vectorEffect="non-scaling-stroke" d="M12 20h10" />
        <path vectorEffect="non-scaling-stroke" d="M12 32h10" />
        <path vectorEffect="non-scaling-stroke" d="M12 44h10" />
        <path
          vectorEffect="non-scaling-stroke"
          d="M28 22h16"
          stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        />
      </g>
    </svg>
  );
}
