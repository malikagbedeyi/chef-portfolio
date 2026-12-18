import type { ReactNode } from "react";
import type { SectionTypeKey } from "@/lib/sections";
import { cn } from "@/lib/cn";

/**
 * Tiny drawings of what each kind of section looks like, so the chef can recognise them at a glance.
 * Pure SVG, no pictures to load. The canvas is 160 × 100.
 */

type Box = { x: number; y: number; w: number; h: number };

/** A stand-in photo: soft block with a little sun and hills. */
function Photo({ x, y, w, h, dark }: Box & { dark?: boolean }) {
  const hill = `M${x} ${y + h} L${x + w * 0.32} ${y + h * 0.52} L${x + w * 0.55} ${y + h * 0.78} L${x + w * 0.72} ${y + h * 0.6} L${x + w} ${y + h * 0.9} L${x + w} ${y + h} Z`;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2} className={dark ? "fill-primary" : "fill-primary/25"} />
      <circle cx={x + w * 0.76} cy={y + h * 0.24} r={Math.max(2, Math.min(w, h) * 0.09)} className={dark ? "fill-white/45" : "fill-white/80"} />
      <path d={hill} className={dark ? "fill-white/20" : "fill-primary/35"} />
    </g>
  );
}

/** Grey lines standing in for text. */
function Lines({ x, y, w, n = 3, gap = 5, light }: { x: number; y: number; w: number; n?: number; gap?: number; light?: boolean }) {
  return (
    <g className={light ? "fill-white/55" : "fill-text/20"}>
      {Array.from({ length: n }).map((_, i) => (
        <rect key={i} x={x} y={y + i * gap} width={i === n - 1 ? w * 0.65 : w} height={2} rx={1} />
      ))}
    </g>
  );
}

function Heading({ x, y, w, light, h = 4 }: { x: number; y: number; w: number; light?: boolean; h?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx={h / 2} className={light ? "fill-white" : "fill-text/80"} />;
}

function Eyebrow({ x, y, w = 14, light }: { x: number; y: number; w?: number; light?: boolean }) {
  return <rect x={x} y={y} width={w} height={2} rx={1} className={light ? "fill-white/70" : "fill-accent"} />;
}

function Button({ x, y, w = 20, ghost, light }: { x: number; y: number; w?: number; ghost?: boolean; light?: boolean }) {
  if (ghost) return <rect x={x + 0.5} y={y + 0.5} width={w - 1} height={7} rx={3.5} fill="none" strokeWidth={1} className={light ? "stroke-white" : "stroke-primary"} />;
  return <rect x={x} y={y} width={w} height={8} rx={4} className={light ? "fill-white" : "fill-primary"} />;
}

function Card({ x, y, w, h }: Box) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={2.5} className="fill-white stroke-border-strong/40" strokeWidth={0.75} />
    </g>
  );
}

const ART: Record<SectionTypeKey, () => ReactNode> = {
  HERO: () => (
    <>
      <Photo x={0} y={0} w={160} h={100} dark />
      <rect width={160} height={100} className="fill-black/25" />
      <Eyebrow x={14} y={30} light />
      <Heading x={14} y={38} w={78} light h={6} />
      <Heading x={14} y={48} w={56} light h={6} />
      <Lines x={14} y={61} w={60} n={2} light />
      <Button x={14} y={74} light />
      <Button x={39} y={74} w={20} ghost light />
      <path d="M77 91l3 3 3-3" fill="none" strokeWidth={1.2} className="stroke-white/70" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  INTRO: () => (
    <>
      <Photo x={14} y={14} w={50} h={72} />
      <Eyebrow x={78} y={22} />
      <Heading x={78} y={30} w={60} h={5} />
      <Heading x={78} y={39} w={42} h={5} />
      <Lines x={78} y={51} w={68} n={4} />
      <Button x={78} y={76} w={24} />
    </>
  ),
  SPLIT_FEATURE: () => (
    <>
      <Eyebrow x={12} y={22} />
      <Heading x={12} y={30} w={54} h={5} />
      <Lines x={12} y={43} w={62} n={4} />
      <Button x={12} y={68} />
      <Button x={37} y={68} w={20} ghost />
      <Photo x={88} y={14} w={60} h={72} />
      <circle cx={118} cy={50} r={9} className="fill-white/90" />
      <path d="M115.5 45.5l8 4.5-8 4.5z" className="fill-primary" />
    </>
  ),
  SIGNATURE_DISHES: () => (
    <>
      <Eyebrow x={12} y={10} />
      <Heading x={12} y={17} w={50} h={5} />
      {[8, 56, 104, 152].map((x) => (
        <g key={x}>
          <Photo x={x} y={32} w={42} h={46} />
          <Heading x={x} y={83} w={28} h={3} />
          <Lines x={x} y={90} w={36} n={1} />
        </g>
      ))}
    </>
  ),
  SERVICES: () => (
    <>
      <Photo x={10} y={10} w={40} h={36} />
      <Heading x={58} y={16} w={46} h={4} />
      <Lines x={58} y={25} w={70} n={3} />
      <Photo x={110} y={54} w={40} h={36} />
      <Heading x={12} y={60} w={46} h={4} />
      <Lines x={12} y={69} w={80} n={3} />
    </>
  ),
  STATS: () => (
    <>
      <rect width={160} height={100} className="fill-primary" />
      {[26, 80, 134].map((cx, i) => (
        <g key={cx}>
          <text x={cx} y={54} textAnchor="middle" fontSize={20} fontWeight={700} className="fill-white" fontFamily="Georgia, serif">
            {["12", "300", "5"][i]}
          </text>
          <rect x={cx - 14} y={64} width={28} height={2} rx={1} className="fill-white/55" />
        </g>
      ))}
    </>
  ),
  GALLERY_PREVIEW: () => (
    <>
      <Photo x={10} y={10} w={44} h={50} />
      <Photo x={58} y={10} w={44} h={30} />
      <Photo x={106} y={10} w={44} h={44} />
      <Photo x={10} y={64} w={44} h={26} />
      <Photo x={58} y={44} w={44} h={46} />
      <Photo x={106} y={58} w={44} h={32} />
    </>
  ),
  TESTIMONIALS: () => (
    <>
      <text x={80} y={46} textAnchor="middle" fontSize={50} fontFamily="Georgia, serif" className="fill-accent/70">
        “
      </text>
      <Lines x={32} y={52} w={96} n={3} gap={6} />
      <circle cx={70} cy={86} r={2} className="fill-primary" />
      <circle cx={80} cy={86} r={2} className="fill-text/20" />
      <circle cx={90} cy={86} r={2} className="fill-text/20" />
    </>
  ),
  PRESS_STRIP: () => (
    <>
      <Eyebrow x={62} y={26} w={36} />
      {[10, 46, 82, 118].map((x, i) => (
        <rect key={x} x={x} y={44} width={i % 2 ? 26 : 32} height={12} rx={3} className="fill-text/15" />
      ))}
      <path d="M10 70h140" strokeWidth={0.8} className="stroke-border-strong/50" />
      <Lines x={36} y={78} w={88} n={1} />
    </>
  ),
  TIMELINE: () => (
    <>
      <rect x={79} y={8} width={2} height={84} rx={1} className="fill-primary/30" />
      {[18, 44, 70].map((y, i) => (
        <g key={y}>
          <circle cx={80} cy={y + 3} r={3.5} className="fill-primary" />
          <Heading x={i % 2 ? 22 : 92} y={y} w={30} h={3} />
          <Lines x={i % 2 ? 22 : 92} y={y + 8} w={48} n={2} gap={4.5} />
        </g>
      ))}
    </>
  ),
  QUOTE: () => (
    <>
      <text x={80} y={36} textAnchor="middle" fontSize={34} fontFamily="Georgia, serif" className="fill-accent/70">
        “
      </text>
      <Heading x={26} y={42} w={108} h={5} />
      <Heading x={40} y={52} w={80} h={5} />
      <rect x={66} y={72} width={28} height={2} rx={1} className="fill-text/30" />
    </>
  ),
  VIDEO_FEATURE: () => (
    <>
      <Photo x={8} y={14} w={144} h={72} dark />
      <circle cx={80} cy={50} r={12} className="fill-white/90" />
      <path d="M76.5 43.5l11 6.5-11 6.5z" className="fill-primary" />
      <Heading x={16} y={74} w={44} light h={4} />
    </>
  ),
  FAQ: () => (
    <>
      <Heading x={44} y={10} w={72} h={4} />
      {[24, 50, 64, 78].map((y, i) => (
        <g key={y}>
          <rect x={20} y={y} width={120} height={i === 0 ? 22 : 11} rx={2.5} className="fill-white stroke-border-strong/40" strokeWidth={0.75} />
          <rect x={26} y={y + 4.5} width={56} height={2.5} rx={1.2} className="fill-text/70" />
          <path d={i === 0 ? "M126 29l3-3 3 3" : `M126 ${y + 4}l3 3 3-3`} fill="none" strokeWidth={1.1} className="stroke-primary" strokeLinecap="round" strokeLinejoin="round" />
          {i === 0 && <Lines x={26} y={36} w={100} n={2} gap={4.5} />}
        </g>
      ))}
    </>
  ),
  CTA_BANNER: () => (
    <>
      <rect x={0} y={20} width={160} height={60} className="fill-primary" />
      <Heading x={42} y={33} w={76} light h={5} />
      <Lines x={52} y={44} w={56} n={1} light />
      <Button x={48} y={58} light />
      <Button x={84} y={58} w={26} ghost light />
    </>
  ),
  CONTACT_DETAILS: () => (
    <>
      <Eyebrow x={12} y={14} />
      <Heading x={12} y={21} w={46} h={5} />
      {[38, 52, 66].map((y) => (
        <g key={y}>
          <circle cx={16} cy={y + 2} r={3} className="fill-primary/30" />
          <Lines x={24} y={y + 1} w={42} n={1} />
        </g>
      ))}
      <Card x={84} y={10} w={68} h={80} />
      {[18, 32, 46].map((y) => (
        <rect key={y} x={90} y={y} width={56} height={9} rx={2} fill="none" strokeWidth={0.8} className="stroke-border-strong" />
      ))}
      <rect x={90} y={60} width={56} height={14} rx={2} fill="none" strokeWidth={0.8} className="stroke-border-strong" />
      <Button x={90} y={78} w={30} />
    </>
  ),
  RICH_TEXT: () => (
    <>
      <Eyebrow x={22} y={12} />
      <Heading x={22} y={19} w={64} h={5} />
      <Lines x={22} y={32} w={116} n={3} />
      {[54, 61, 68].map((y) => (
        <g key={y}>
          <circle cx={25} cy={y + 1} r={1.6} className="fill-primary" />
          <Lines x={32} y={y} w={70 - (y - 54) * 2} n={1} />
        </g>
      ))}
      <Lines x={22} y={80} w={116} n={2} />
    </>
  ),
};

/** The little drawing for one section type. Decorative, so hidden from screen readers. */
export function SectionArt({ type, className }: { type: string; className?: string }) {
  const draw = (ART as Record<string, () => ReactNode>)[type] ?? ART.RICH_TEXT;
  return (
    <svg viewBox="0 0 160 100" aria-hidden focusable={false} className={cn("block overflow-hidden rounded-theme-sm bg-background", className ?? "h-auto w-full")} preserveAspectRatio="xMidYMid slice">
      <rect width={160} height={100} className="fill-background" />
      {draw()}
    </svg>
  );
}
