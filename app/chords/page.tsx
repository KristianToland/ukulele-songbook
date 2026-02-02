"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import {
  chordDatabase,
  chordCategories,
  TOTAL_CHORDS,
  normalizeChordName,
  extractChordsFromContent,
} from "@/lib/chordUtils";
import ChordCard from "@/components/ChordCard";

type Song = {
  id: string;
  title: string;
  content: string | null;
};

export default function ChordsLibrary() {
  const [masteredChords, setMasteredChords] = useState<Set<string>>(new Set());
  const [chordSongCounts, setChordSongCounts] = useState<Map<string, number>>(
    new Map()
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMasteredChords();
  }, []);

  const fetchMasteredChords = async () => {
    try {
      const { data: masteredSongs, error } = await supabase
        .from("songs")
        .select("id, title, content")
        .eq("status", "mastered");

      if (error) {
        console.error("Error fetching mastered songs:", error);
        return;
      }

      const chordsSet = new Set<string>();
      const countsMap = new Map<string, number>();

      (masteredSongs || []).forEach((song: Song) => {
        if (!song.content) return;

        const chords = extractChordsFromContent(song.content);
        const uniqueSongChords = new Set<string>();

        chords.forEach((chord) => {
          const normalized = normalizeChordName(chord);
          if (chordDatabase[normalized]) {
            chordsSet.add(normalized);
            // Only count each chord once per song
            if (!uniqueSongChords.has(normalized)) {
              uniqueSongChords.add(normalized);
              countsMap.set(normalized, (countsMap.get(normalized) || 0) + 1);
            }
          }
        });
      });

      setMasteredChords(chordsSet);
      setChordSongCounts(countsMap);
    } catch (error) {
      console.error("Unexpected error:", error);
    } finally {
      setLoading(false);
    }
  };

  const masteredCount = masteredChords.size;
  const progressPercent = Math.round((masteredCount / TOTAL_CHORDS) * 100);

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600 dark:text-gray-400">
            Loading chord library...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
          Chords Library
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Your chord collection - master songs to unlock chords
        </p>
      </div>

      {/* Progress Section */}
      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow-lg p-6 mb-8">
        <div className="flex items-center justify-between mb-3">
          <span className="text-2xl font-bold text-ochre-500 dark:text-ochre-500">
            {masteredCount}/{TOTAL_CHORDS} chords mastered
          </span>
          <span className="text-lg font-medium text-gray-600 dark:text-gray-400">
            {progressPercent}%
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-warmGray-700 rounded-full h-4 overflow-hidden">
          <div
            className="bg-gradient-to-r from-ochre-500 to-ochre-700 h-4 rounded-full transition-all duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Chord Categories */}
      <div className="space-y-8">
        {Object.entries(chordCategories).map(([categoryName, chords]) => {
          const categoryMastered = chords.filter((chord) =>
            masteredChords.has(chord)
          ).length;

          return (
            <div
              key={categoryName}
              className="bg-white dark:bg-warmGray-700 rounded-lg shadow-lg p-6"
            >
              {/* Category Header */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  {categoryName}
                </h2>
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                  {categoryMastered}/{chords.length} mastered
                </span>
              </div>

              {/* Chord Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
                {chords.map((chord) => {
                  const fingering = chordDatabase[chord];
                  const isMastered = masteredChords.has(chord);
                  const songCount = chordSongCounts.get(chord) || 0;

                  return (
                    <ChordCard
                      key={chord}
                      chord={chord}
                      fingering={fingering}
                      isMastered={isMastered}
                      songCount={songCount}
                    />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
