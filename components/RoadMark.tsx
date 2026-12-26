// The app mark: a winding road with three milestones. Same geometry as the "roadmap" favicon glyph.
export default function RoadMark({ className = "" }: { className?: string }) {
  return (
    <svg className={`mark ${className}`} viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="14" fill="var(--accent)" />
      <path d="M22 58 C22 44 44 46 44 34 C44 24 24 24 24 14 C24 11 25 9 27 6" fill="none" stroke="#FBF6EE" strokeWidth="11" strokeLinecap="round" />
      <path d="M22 58 C22 44 44 46 44 34 C44 24 24 24 24 14 C24 11 25 9 27 6" fill="none" stroke="var(--accent)" strokeWidth="2" strokeDasharray="4 5" />
      <circle className="mark-stop" style={{ ["--i" as string]: 0 }} cx="44" cy="51" r="6" fill="#E3BE6E" />
      <circle className="mark-stop" style={{ ["--i" as string]: 1 }} cx="18" cy="35" r="6" fill="#E3BE6E" />
      <circle className="mark-stop" style={{ ["--i" as string]: 2 }} cx="45" cy="14" r="6" fill="#E3BE6E" />
    </svg>
  );
}
