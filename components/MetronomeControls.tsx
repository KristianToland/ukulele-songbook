"use client";

import { Play, Pause, Minus, Plus } from "lucide-react";
import { useMetronome } from "@/lib/useMetronome";

export default function MetronomeControls() {
  const {
    isPlaying,
    bpm,
    beatsPerMeasure,
    currentBeat,
    toggle,
    incrementBpm,
    setBeatsPerMeasure,
    MIN_BPM,
    MAX_BPM,
  } = useMetronome();

  return (
    <div className="p-4 border-t border-coral-200 dark:border-warmGray-800">
      <p className="text-sm text-coral-700 dark:text-gray-400 mb-2">Metronome:</p>

      {/* Beat indicators */}
      <div className="flex items-center justify-center space-x-1.5 mb-3" aria-hidden="true">
        {Array.from({ length: beatsPerMeasure }).map((_, beatIndex) => (
          <div
            key={beatIndex}
            className={`w-3 h-3 rounded-full transition-all duration-75 ${
              isPlaying && currentBeat === beatIndex
                ? beatIndex === 0
                  ? "bg-red-500 scale-125"
                  : "bg-coral-500 scale-125"
                : isPlaying
                ? "bg-coral-300 dark:bg-gray-600"
                : "bg-coral-200 dark:bg-warmGray-700"
            }`}
          />
        ))}
      </div>

      <div className="flex items-center space-x-3">
        {/* Play/Pause button */}
        <button
          onClick={toggle}
          className={`p-2 rounded-full transition-colors ${
            isPlaying
              ? "bg-coral-500 text-white"
              : "bg-coral-200 dark:bg-warmGray-700 text-coral-700 dark:text-gray-300 hover:bg-coral-300 dark:hover:bg-warmGray-600"
          }`}
          aria-label={isPlaying ? "Stop metronome" : "Start metronome"}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
        </button>

        {/* BPM controls */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => incrementBpm(-5)}
            disabled={bpm <= MIN_BPM}
            className="w-7 h-7 rounded bg-coral-200 dark:bg-warmGray-700 text-coral-700 dark:text-gray-300 hover:bg-coral-300 dark:hover:bg-warmGray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            aria-label="Decrease BPM"
          >
            <Minus size={14} />
          </button>
          <span className="w-10 text-center text-sm font-medium text-coral-700 dark:text-white">
            {bpm}
          </span>
          <button
            onClick={() => incrementBpm(5)}
            disabled={bpm >= MAX_BPM}
            className="w-7 h-7 rounded bg-coral-200 dark:bg-warmGray-700 text-coral-700 dark:text-gray-300 hover:bg-coral-300 dark:hover:bg-warmGray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            aria-label="Increase BPM"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>

      {/* Beats per measure controls */}
      <div className="mt-3 flex items-center space-x-2">
        <p className="text-xs text-coral-600 dark:text-gray-500">Beats:</p>
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setBeatsPerMeasure(Math.max(1, beatsPerMeasure - 1))}
            disabled={beatsPerMeasure <= 1}
            className="w-6 h-6 rounded bg-coral-200 dark:bg-warmGray-700 text-coral-700 dark:text-gray-300 hover:bg-coral-300 dark:hover:bg-warmGray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            aria-label="Decrease beats"
          >
            <Minus size={12} />
          </button>
          <span className="w-5 text-center text-sm font-medium text-coral-700 dark:text-white">
            {beatsPerMeasure}
          </span>
          <button
            onClick={() => setBeatsPerMeasure(Math.min(8, beatsPerMeasure + 1))}
            disabled={beatsPerMeasure >= 8}
            className="w-6 h-6 rounded bg-coral-200 dark:bg-warmGray-700 text-coral-700 dark:text-gray-300 hover:bg-coral-300 dark:hover:bg-warmGray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
            aria-label="Increase beats"
          >
            <Plus size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}
