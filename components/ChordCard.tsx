"use client";

import { ChordDiagram } from "./ChordChart";

type ChordCardProps = {
  chord: string;
  fingering: number[];
  isMastered: boolean;
  songCount: number;
};

export default function ChordCard({
  chord,
  fingering,
  isMastered,
  songCount,
}: ChordCardProps) {
  return (
    <div
      className={`
        relative rounded-lg p-3 transition-all
        ${
          isMastered
            ? "bg-gradient-to-br from-ochre-100 to-ochre-100 dark:from-ochre-900/30 dark:to-ochre-900/30 border-2 border-ochre-500 dark:border-ochre-500 shadow-lg shadow-ochre-100/50 dark:shadow-ochre-500/20"
            : "bg-gray-100 dark:bg-warmGray-700 border border-gray-300 dark:border-gray-700 opacity-40 grayscale"
        }
      `}
    >
      {/* Song count badge for mastered chords */}
      {isMastered && songCount > 0 && (
        <div className="absolute -top-2 -right-2 bg-ochre-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shadow">
          {songCount}
        </div>
      )}

      <ChordDiagram chord={chord} fingering={fingering} />
    </div>
  );
}
