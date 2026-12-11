import {
  BookStackDoodle,
  DashedArrowDoodle,
  HourglassDoodle,
  OpenBookDoodle,
  PaperclipDoodle,
  PencilDoodle,
  RulerDoodle,
  StickyNoteDoodle,
} from "@/components/doodles";

export function HeroDoodleComposition() {
  return (
    <div aria-hidden="true" className="pointer-events-none w-full select-none">
      {/* Desktop Desk Flat-Lay Composition (fits ~290-330px bounding box) */}
      <div className="doodle-hover-zone relative mx-auto hidden h-[320px] w-full max-w-[460px] md:block">
        {/* Top-left: Sticky Note */}
        <div
          className="doodle-float-medium absolute top-2 left-6"
          style={{ transform: "rotate(-5.2deg)" }}
        >
          <div className="doodle-hover-tilt">
            <StickyNoteDoodle size={68} accent />
          </div>
        </div>

        {/* Top-right: Hourglass with accent sand */}
        <div
          className="doodle-float-slow absolute top-1 right-10"
          style={{ transform: "rotate(4.6deg)" }}
        >
          <div className="doodle-hover-tilt">
            <HourglassDoodle size={68} accent />
          </div>
        </div>

        {/* Left: Open Notebook overlapping behind books */}
        <div
          className="absolute bottom-14 left-0"
          style={{ transform: "rotate(-6.8deg)" }}
        >
          <div className="doodle-hover-tilt">
            <OpenBookDoodle size={135} accent />
          </div>
        </div>

        {/* Center-Right Anchor: Stack of 3 Books (~220px) */}
        <div
          className="absolute right-4 bottom-8"
          style={{ transform: "rotate(-3.5deg)" }}
        >
          <div className="doodle-hover-tilt">
            <BookStackDoodle size={220} accent />
          </div>
        </div>

        {/* Crossing Diagonally: Pencil */}
        <div
          className="doodle-float-late absolute top-24 left-[36%]"
          style={{ transform: "rotate(7.4deg)" }}
        >
          <div className="doodle-hover-tilt">
            <PencilDoodle size={108} accent />
          </div>
        </div>

        {/* Small Accent: Paperclip near notebook */}
        <div
          className="absolute top-28 left-24"
          style={{ transform: "rotate(6.1deg)" }}
        >
          <div className="doodle-hover-tilt">
            <PaperclipDoodle size={44} />
          </div>
        </div>

        {/* Small Accent: Ruler tucked below */}
        <div
          className="absolute right-24 bottom-1"
          style={{ transform: "rotate(-1.8deg)" }}
        >
          <div className="doodle-hover-tilt">
            <RulerDoodle size={104} accent />
          </div>
        </div>

        {/* Dashed Hand-Drawn Arrow pointing left/down toward CTA */}
        <div
          className="absolute bottom-3 -left-8"
          style={{ transform: "rotate(2.3deg)" }}
        >
          <DashedArrowDoodle size={104} accent />
        </div>
      </div>

      {/* Mobile (<768px): Books, Hourglass, and Pencil only */}
      <div className="relative mx-auto flex h-[220px] max-w-[320px] items-center justify-center md:hidden">
        <div
          className="doodle-float-slow absolute top-1 right-6"
          style={{ transform: "rotate(5.3deg)" }}
        >
          <HourglassDoodle size={56} accent />
        </div>

        <div style={{ transform: "rotate(-2.9deg)" }}>
          <BookStackDoodle size={180} accent />
        </div>

        <div
          className="doodle-float-medium absolute bottom-4 left-4"
          style={{ transform: "rotate(6.9deg)" }}
        >
          <PencilDoodle size={84} accent />
        </div>
      </div>
    </div>
  );
}
