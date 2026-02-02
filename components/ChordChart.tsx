"use client";

import { chordDatabase, normalizeChordName } from "@/lib/chordUtils";

export function ChordDiagram({ chord, fingering }: { chord: string; fingering: number[] }) {
  const width = 60;
  const height = 80;
  const stringSpacing = 12;
  const fretSpacing = 15;
  const startX = 12;
  const startY = 20;
  const numFrets = 4;

  const minFret = Math.min(...fingering.filter(f => f > 0));
  const maxFret = Math.max(...fingering);
  const startFret = maxFret > 4 ? minFret : 1;
  const showFretNumber = startFret > 1;

  return (
    <div className="flex flex-col items-center">
      <span className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-1">{chord}</span>
      <svg width={width} height={height} className="text-gray-800 dark:text-gray-200">
        {/* Nut or fret number */}
        {startFret === 1 ? (
          <rect x={startX - 2} y={startY - 3} width={stringSpacing * 3 + 4} height={3} fill="currentColor" />
        ) : (
          <text x={4} y={startY + fretSpacing / 2} fontSize="10" fill="currentColor">{startFret}</text>
        )}

        {/* Frets */}
        {Array.from({ length: numFrets + 1 }).map((_, i) => (
          <line
            key={`fret-${i}`}
            x1={startX}
            y1={startY + i * fretSpacing}
            x2={startX + stringSpacing * 3}
            y2={startY + i * fretSpacing}
            stroke="currentColor"
            strokeWidth={1}
          />
        ))}

        {/* Strings */}
        {Array.from({ length: 4 }).map((_, i) => (
          <line
            key={`string-${i}`}
            x1={startX + i * stringSpacing}
            y1={startY}
            x2={startX + i * stringSpacing}
            y2={startY + numFrets * fretSpacing}
            stroke="currentColor"
            strokeWidth={1}
          />
        ))}

        {/* Finger positions */}
        {fingering.map((fret, stringIndex) => {
          if (fret === 0) {
            // Open string
            return (
              <circle
                key={`open-${stringIndex}`}
                cx={startX + stringIndex * stringSpacing}
                cy={startY - 8}
                r={4}
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
              />
            );
          } else if (fret === -1) {
            // Muted string
            return (
              <text
                key={`muted-${stringIndex}`}
                x={startX + stringIndex * stringSpacing}
                y={startY - 5}
                fontSize="10"
                textAnchor="middle"
                fill="currentColor"
              >
                ×
              </text>
            );
          } else {
            // Fretted note
            const displayFret = fret - startFret + 1;
            if (displayFret > 0 && displayFret <= numFrets) {
              return (
                <circle
                  key={`fret-${stringIndex}`}
                  cx={startX + stringIndex * stringSpacing}
                  cy={startY + (displayFret - 0.5) * fretSpacing}
                  r={5}
                  fill="currentColor"
                />
              );
            }
          }
          return null;
        })}
      </svg>
    </div>
  );
}

export default function ChordCharts({ chords }: { chords: string[] }) {
  if (chords.length === 0) return null;

  const uniqueChords = [...new Set(chords)];

  return (
    <div className="mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
      <p className="text-lg font-bold text-gray-700 dark:text-gray-300 font-sans mb-3">Chords used</p>
      <div className="flex flex-wrap gap-4">
        {uniqueChords.map((chord) => {
          const normalized = normalizeChordName(chord);
          const fingering = chordDatabase[normalized];

          if (fingering) {
            return <ChordDiagram key={chord} chord={chord} fingering={fingering} />;
          } else {
            // Show chord name without diagram if not in database
            return (
              <div key={chord} className="flex flex-col items-center">
                <span className="text-sm font-bold text-gray-800 dark:text-gray-200 mb-1">{chord}</span>
                <div className="w-[60px] h-[80px] flex items-center justify-center text-gray-400 text-xs">
                  (no chart)
                </div>
              </div>
            );
          }
        })}
      </div>
    </div>
  );
}
