/** The 8×8 ordered-dither matrix; values run 0–63. */
const BAYER_8 = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
] as const;

/**
 * A Bayer 8×8 dot field in `currentColor`. Dot size follows the matrix value,
 * so repeated it reads as dither rather than a flat grid. `id` must be unique
 * within the document; the pattern is referenced by URL.
 */
export function BayerField({ id, className }: { id: string; className?: string }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
          {BAYER_8.flatMap((row, y) =>
            row.map((value, x) => {
              const r = 0.45 + (value / 63) * 2.35;
              return (
                <circle
                  key={`${x}-${y}`}
                  cx={x * 8 + 4}
                  cy={y * 8 + 4}
                  r={r}
                  fill="currentColor"
                  opacity={0.28 + (value / 63) * 0.72}
                />
              );
            }),
          )}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
