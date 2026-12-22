// Widths of Anybody at its widest, heaviest setting, in ems. Good enough to pick
// a type size; textLength then makes each line land exactly on both edges.
const WIDTHS: Record<string, number> = { " ": 0.42, "-": 0.5, ".": 0.4, I: 0.51, J: 0.85, L: 0.92, E: 0.98, F: 0.95, A: 1.2, M: 1.41, W: 1.6 };
const ems = (line: string) => [...line.toUpperCase()].reduce((w, ch) => w + (WIDTHS[ch] ?? 1.09), 0);

export function Name({ lines }: { lines: string[] }) {
  return (
    <span className="name" aria-hidden="true">
      {lines.map((line) => {
        const size = 1000 / ems(line);
        const height = size * 0.69;
        return (
          <svg key={line} viewBox={`0 0 1000 ${height.toFixed(1)}`} focusable="false">
            <text x="0" y={(height - size * 0.008).toFixed(1)} fontSize={size.toFixed(1)} textLength="1000" lengthAdjust="spacingAndGlyphs">{line.toUpperCase()}</text>
          </svg>
        );
      })}
    </span>
  );
}
