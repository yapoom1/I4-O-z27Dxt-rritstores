import React from "react";

interface RRITLogoProps {
  /** Height of the rendered logo in px. Width scales proportionally. */
  height?: number;
  /** Stroke / fill colour for all paths and text. */
  color?: string;
  className?: string;
}

/**
 * Pixel-perfect replica of the RR IT STORES brand mark.
 *
 * Structure (matching the reference image):
 *  • A single thick blue triangle outline (no double border)
 *  • "RR"  — large bold text in Inter font, centered in the upper half
 *  • "IT STORES" — wide, tech-style text in Orbitron font, centered at the base
 *
 * ViewBox: 0 0 300 270  (width × height)
 */
const RRITLogo = React.memo<RRITLogoProps>(({
  height = 72,
  color = "#1a1aff",
  className = "",
}) => {
  const vw = 300;
  const vh = 270;
  const w = (height * vw) / vh;

  return (
    <svg
      viewBox={`0 0 ${vw} ${vh}`}
      width={w}
      height={height}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="RR IT STORES"
      role="img"
    >
      {/* 
        Single thick triangle border. 
        Stroke width 22 matches the reference image proportion perfectly.
      */}
      <polygon
        points="150,15 285,250 15,250"
        fill="none"
        stroke={color}
        strokeWidth="22"
        strokeLinejoin="miter"
      />

      {/* 
        "RR" - Large bold sans-serif text.
        Using the loaded Inter font (or falling back to system-ui/Arial).
      */}
      <text
        x="150"
        y="170"
        textAnchor="middle"
        fontFamily="var(--font-inter), system-ui, -apple-system, sans-serif"
        fontSize="76"
        fontWeight="900"
        fill={color}
        letterSpacing="-3"
      >
        RR
      </text>

      {/* 
        "IT STORES" - Wide futuristic geometric text.
        Using the loaded Orbitron font.
      */}
      <text
        x="153"
        y="222"
        textAnchor="middle"
        fontFamily="var(--font-orbitron), 'Orbitron', monospace"
        fontSize="21"
        fontWeight="800"
        fill={color}
        letterSpacing="5"
      >
        IT STORES
      </text>
    </svg>
  );
});

RRITLogo.displayName = "RRITLogo";
export default RRITLogo;
