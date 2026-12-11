import {
  BookmarkRibbonDoodle,
  HighlighterDoodle,
  PocketWatchDoodle,
} from "@/components/doodles";

export function PageMarginDoodles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 hidden overflow-hidden min-[1281px]:block"
    >
      {/* Left gutter */}
      <div
        className="absolute top-44 left-8 opacity-25"
        style={{ transform: "rotate(-7.6deg)" }}
      >
        <BookmarkRibbonDoodle size={52} accent />
      </div>

      {/* Right gutters, vertically spaced */}
      <div
        className="absolute top-36 right-8 opacity-25"
        style={{ transform: "rotate(6.4deg)" }}
      >
        <PocketWatchDoodle size={56} accent />
      </div>

      <div
        className="absolute bottom-36 right-10 opacity-25"
        style={{ transform: "rotate(-4.9deg)" }}
      >
        <HighlighterDoodle size={60} accent />
      </div>
    </div>
  );
}
