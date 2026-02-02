"use client";

import { Play, Pause, Minus, Plus } from "lucide-react";
import { useAutoscroll } from "@/lib/YouTubeContext";
import { useMetronome } from "@/lib/useMetronome";

export default function SongControls() {
  const { isScrolling, setIsScrolling, scrollSpeed, setScrollSpeed } = useAutoscroll();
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
    <div className="lg:hidden mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
      <div className="space-y-4">
        {/* Autoscroll Controls */}
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-600 dark:text-gray-400 w-20">Autoscroll:</span>
          <button
            onClick={() => setIsScrolling(!isScrolling)}
            className={`p-2 rounded-full transition-colors ${
              isScrolling
                ? "bg-coral-500 text-white"
                : "bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
            }`}
            aria-label={isScrolling ? "Pause autoscroll" : "Start autoscroll"}
          >
            {isScrolling ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <div className="flex space-x-1">
            {[1, 2, 3].map((speed) => (
              <button
                key={speed}
                onClick={() => setScrollSpeed(speed)}
                className={`w-7 h-7 rounded text-sm font-medium transition-colors ${
                  scrollSpeed === speed
                    ? "bg-coral-500 text-white"
                    : "bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                }`}
              >
                {speed}
              </button>
            ))}
          </div>
        </div>

        {/* Metronome Controls */}
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-600 dark:text-gray-400 w-20">Metronome:</span>
            <button
              onClick={toggle}
              className={`p-2 rounded-full transition-colors ${
                isPlaying
                  ? "bg-coral-500 text-white"
                  : "bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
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
                className="w-7 h-7 rounded bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                aria-label="Decrease BPM"
              >
                <Minus size={14} />
              </button>
              <span className="w-10 text-center text-sm font-medium text-gray-900 dark:text-white">
                {bpm}
              </span>
              <button
                onClick={() => incrementBpm(5)}
                disabled={bpm >= MAX_BPM}
                className="w-7 h-7 rounded bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                aria-label="Increase BPM"
              >
                <Plus size={14} />
              </button>
            </div>

            {/* Beat indicators */}
            <div className="flex items-center space-x-1" aria-hidden="true">
              {Array.from({ length: beatsPerMeasure }).map((_, beatIndex) => (
                <div
                  key={beatIndex}
                  className={`w-2.5 h-2.5 rounded-full transition-all duration-75 ${
                    isPlaying && currentBeat === beatIndex
                      ? beatIndex === 0
                        ? "bg-red-500 scale-125"
                        : "bg-coral-500 scale-125"
                      : isPlaying
                      ? "bg-gray-400 dark:bg-gray-600"
                      : "bg-gray-300 dark:bg-warmGray-700"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Beats per measure controls */}
          <div className="flex items-center space-x-3">
            <span className="text-sm text-gray-600 dark:text-gray-400 w-20">Beats:</span>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setBeatsPerMeasure(Math.max(1, beatsPerMeasure - 1))}
                disabled={beatsPerMeasure <= 1}
                className="w-7 h-7 rounded bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                aria-label="Decrease beats"
              >
                <Minus size={14} />
              </button>
              <span className="w-6 text-center text-sm font-medium text-gray-900 dark:text-white">
                {beatsPerMeasure}
              </span>
              <button
                onClick={() => setBeatsPerMeasure(Math.min(8, beatsPerMeasure + 1))}
                disabled={beatsPerMeasure >= 8}
                className="w-7 h-7 rounded bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                aria-label="Increase beats"
              >
                <Plus size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
