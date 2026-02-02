"use client";

import { ChevronUp, ChevronDown, X } from "lucide-react";

type Song = {
  id: string;
  title: string;
  artist: string;
  status: string;
  difficulty: number;
};

type PlaylistSongItemProps = {
  song: Song;
  position: number;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onRemove: () => void;
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "mastered":
      return "bg-ochre-100 dark:bg-ochre-900 text-ochre-700 dark:text-ochre-100";
    case "good":
      return "bg-sage-100 dark:bg-sage-900 text-sage-700 dark:text-sage-100";
    case "learning":
      return "bg-mauve-100 dark:bg-mauve-900 text-mauve-700 dark:text-mauve-100";
    case "not_started":
      return "bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-stone-100";
    default:
      return "bg-stone-100 dark:bg-stone-900 text-stone-700 dark:text-stone-100";
  }
};

const getStatusLabel = (status: string) => {
  switch (status) {
    case "mastered":
      return "Mastered";
    case "good":
      return "Good";
    case "learning":
      return "Learning";
    case "not_started":
      return "Not Started";
    default:
      return status;
  }
};

export default function PlaylistSongItem({
  song,
  position,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onRemove,
}: PlaylistSongItemProps) {
  return (
    <div className="flex items-center p-4 bg-white dark:bg-warmGray-700 border-b border-gray-200 dark:border-gray-700 last:border-b-0">
      {/* Position number */}
      <span className="w-8 text-gray-400 dark:text-gray-500 font-medium">
        {position}.
      </span>

      {/* Song info */}
      <div className="flex-1 ml-2">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          {song.title}
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">{song.artist}</p>
      </div>

      {/* Status badge */}
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium mr-4 ${getStatusColor(
          song.status
        )}`}
      >
        {getStatusLabel(song.status)}
      </span>

      {/* Reorder buttons */}
      <div className="flex items-center space-x-1">
        <button
          onClick={onMoveUp}
          disabled={isFirst}
          className={`p-2 rounded-lg transition-colors ${
            isFirst
              ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
              : "text-gray-600 dark:text-gray-400 hover:bg-coral-100 dark:hover:bg-warmGray-600"
          }`}
          aria-label="Move up"
        >
          <ChevronUp size={20} />
        </button>
        <button
          onClick={onMoveDown}
          disabled={isLast}
          className={`p-2 rounded-lg transition-colors ${
            isLast
              ? "text-gray-300 dark:text-gray-600 cursor-not-allowed"
              : "text-gray-600 dark:text-gray-400 hover:bg-coral-100 dark:hover:bg-warmGray-600"
          }`}
          aria-label="Move down"
        >
          <ChevronDown size={20} />
        </button>
        <button
          onClick={onRemove}
          className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          aria-label="Remove from playlist"
        >
          <X size={20} />
        </button>
      </div>
    </div>
  );
}
