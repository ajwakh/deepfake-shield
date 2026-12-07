// web/src/components/FrameChart.jsx
// One bar per analysed frame: how fake each frame looked (0 to 100 percent).
// A frame where no face was found has no bar, only a dash.

const WIDTH = 600;
const HEIGHT = 190;
const PAD = { left: 36, right: 8, top: 10, bottom: 24 };
const GRID = [0, 0.5, 1];

export default function FrameChart({ frames }) {
  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const slot = plotWidth / frames.length;
  const barWidth = Math.max(3, slot * 0.6);
  const baseline = PAD.top + plotHeight;
  const withScores = frames.filter((f) => f.score !== null).length;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`Bar chart of the fake score for each of ${frames.length} frames. ${withScores} frames had a face.`}
      className="w-full"
    >
      {GRID.map((value) => {
        const y = PAD.top + plotHeight * (1 - value);
        return (
          <g key={value}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y} y2={y} className="stroke-zinc-700" strokeWidth="1" />
            <text x={PAD.left - 6} y={y + 3} textAnchor="end" className="fill-zinc-500" fontSize="10">
              {Math.round(value * 100)}%
            </text>
          </g>
        );
      })}

      {frames.map((frame, i) => {
        const x = PAD.left + slot * i + (slot - barWidth) / 2;
        const hasScore = frame.score !== null;
        const barHeight = hasScore ? Math.max(1, plotHeight * frame.score) : 0;
        return (
          <g key={frame.index}>
            {hasScore ? (
              <rect x={x} y={baseline - barHeight} width={barWidth} height={barHeight} rx="1.5" className="fill-blue-500">
                <title>{`Frame ${frame.index + 1}: ${Math.round(frame.score * 100)}%`}</title>
              </rect>
            ) : (
              <text x={x + barWidth / 2} y={baseline - 4} textAnchor="middle" className="fill-zinc-500" fontSize="12">
                –<title>{`Frame ${frame.index + 1}: no face found`}</title>
              </text>
            )}
            {(frames.length <= 16 || i % 2 === 0) && (
              <text x={x + barWidth / 2} y={HEIGHT - 8} textAnchor="middle" className="fill-zinc-500" fontSize="10">
                {frame.index + 1}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
