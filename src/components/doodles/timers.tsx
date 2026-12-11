import type { DoodleProps } from "./DoodleDefs";

interface HourglassProps extends DoodleProps {
  animated?: boolean;
}

export function HourglassDoodle({
  className = "",
  size = 64,
  accent = true,
  animated = false,
  style,
}: HourglassProps) {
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
        <path vectorEffect="non-scaling-stroke" d="M16 10h32" />
        <path vectorEffect="non-scaling-stroke" d="M16 54h32" />
        <path
          vectorEffect="non-scaling-stroke"
          d="M21 10c0 12 11 16 11 22s-11 10-11 22"
        />
        <path
          vectorEffect="non-scaling-stroke"
          d="M43 10c0 12-11 16-11 22s11 10 11 22"
        />
        {accent && (
          <g stroke="var(--doodle-accent)">
            <path
              vectorEffect="non-scaling-stroke"
              d="M24 20c5 2 11 2 16 0"
            />
            <path
              vectorEffect="non-scaling-stroke"
              d="M24 50c3-4 13-4 16 0"
            />
            <path
              vectorEffect="non-scaling-stroke"
              d="M27 52h10"
            />
            <line
              vectorEffect="non-scaling-stroke"
              x1="32"
              y1="33"
              x2="32"
              y2="46"
              className={animated ? "doodle-sand-stream" : undefined}
            />
          </g>
        )}
      </g>
    </svg>
  );
}

export function PocketWatchDoodle({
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
        <circle vectorEffect="non-scaling-stroke" cx="32" cy="11" r="4" />
        <path vectorEffect="non-scaling-stroke" d="M29 15h6v4h-6z" />
        <circle vectorEffect="non-scaling-stroke" cx="32" cy="36" r="18" />
        <circle vectorEffect="non-scaling-stroke" cx="32" cy="36" r="14" />
        <path vectorEffect="non-scaling-stroke" d="M32 27v9l6 4" />
        {accent && (
          <circle
            vectorEffect="non-scaling-stroke"
            cx="32"
            cy="36"
            r="1.5"
            stroke="var(--doodle-accent)"
          />
        )}
      </g>
    </svg>
  );
}

export function DeskAlarmClockDoodle({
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
        <circle vectorEffect="non-scaling-stroke" cx="32" cy="35" r="17" />
        <path vectorEffect="non-scaling-stroke" d="M13 21c2-5 7-7 11-5" />
        <path vectorEffect="non-scaling-stroke" d="M51 21c-2-5-7-7-11-5" />
        <path vectorEffect="non-scaling-stroke" d="M20 49l-4 6" />
        <path vectorEffect="non-scaling-stroke" d="M44 49l4 6" />
        <path vectorEffect="non-scaling-stroke" d="M32 25v10l7 3" />
        {accent && (
          <path
            vectorEffect="non-scaling-stroke"
            d="M32 14v4"
            stroke="var(--doodle-accent)"
          />
        )}
      </g>
    </svg>
  );
}

export function StopwatchDoodle({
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
        <path vectorEffect="non-scaling-stroke" d="M27 10h10" />
        <path vectorEffect="non-scaling-stroke" d="M32 10v6" />
        <path vectorEffect="non-scaling-stroke" d="M46 21l4-4" />
        <circle vectorEffect="non-scaling-stroke" cx="32" cy="36" r="18" />
        <path vectorEffect="non-scaling-stroke" d="M32 22v3" />
        <path vectorEffect="non-scaling-stroke" d="M32 47v3" />
        <path vectorEffect="non-scaling-stroke" d="M18 36h3" />
        <path vectorEffect="non-scaling-stroke" d="M43 36h3" />
        <path
          vectorEffect="non-scaling-stroke"
          d="M32 36l8-9"
          stroke={accent ? "var(--doodle-accent)" : "currentColor"}
        />
      </g>
    </svg>
  );
}
