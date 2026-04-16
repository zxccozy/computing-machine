'use client';

interface ScoreBoardProps {
  score: number;
  level: number;
  lines: number;
}

export function ScoreBoard({ score, level, lines }: ScoreBoardProps) {
  return (
    <div className="bg-gray-800 border border-gray-600 p-3 rounded text-white min-w-[100px]">
      <div className="mb-3">
        <div className="text-xs text-gray-400 mb-1 tracking-widest">SCORE</div>
        <div className="text-lg font-mono font-bold tabular-nums">
          {score.toString().padStart(8, '0')}
        </div>
      </div>
      <div className="mb-3">
        <div className="text-xs text-gray-400 mb-1 tracking-widest">LEVEL</div>
        <div className="text-2xl font-mono font-bold">{level}</div>
      </div>
      <div>
        <div className="text-xs text-gray-400 mb-1 tracking-widest">LINES</div>
        <div className="text-lg font-mono">{lines}</div>
      </div>
    </div>
  );
}
