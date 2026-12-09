export function BaseballGlyph({
  color,
  className = "h-[68%] w-[68%]",
}: {
  /** Stitch color (defaults to matching the avatar background) */
  color: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="32" cy="32" r="26" fill="#FFFFFF" />
      <path
        d="M17.5 11.5C25.5 21 25.5 43 17.5 52.5"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M46.5 11.5C38.5 21 38.5 43 46.5 52.5"
        stroke={color}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <g stroke={color} strokeWidth="2.4" strokeLinecap="round">
        <path d="M19.5 18.5L24 17" />
        <path d="M21.5 25L26 24.5" />
        <path d="M22 32H26.5" />
        <path d="M21.5 39L26 39.5" />
        <path d="M19.5 45.5L24 47" />

        <path d="M44.5 18.5L40 17" />
        <path d="M42.5 25L38 24.5" />
        <path d="M42 32H37.5" />
        <path d="M42.5 39L38 39.5" />
        <path d="M44.5 45.5L40 47" />
      </g>
    </svg>
  );
}
