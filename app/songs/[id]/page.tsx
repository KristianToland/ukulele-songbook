"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Music, Pencil, ListPlus } from "lucide-react";
import Link from "next/link";
import { useYouTube, useAutoscroll, useMetronomeContext } from "@/lib/YouTubeContext";
import ChordCharts from "@/components/ChordChart";
import AddToPlaylistModal from "@/components/AddToPlaylistModal";
import SongControls from "@/components/SongControls";
import DifficultyStars from "@/components/DifficultyStars";

function getYouTubeEmbedUrl(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return `https://www.youtube.com/embed/${match[1]}`;
    }
  }
  return null;
}

type Song = {
  id: string;
  title: string;
  artist: string;
  status: string;
  difficulty: number;
  strumming_pattern: string | null;
  capo: string | null;
  content: string | null;
  youtube_url: string | null;
  created_at: string;
};

type ParsedLine =
  | { type: "line"; chords: string; lyrics: string; inChorus: boolean }
  | { type: "comment"; text: string }
  | { type: "chorus_start" }
  | { type: "chorus_end" };

function parseChordPro(content: string) {
  const lines = content.split("\n");
  const parsedLines: ParsedLine[] = [];
  let inChorus = false;

  for (const line of lines) {
    const trimmedLine = line.trim();

    // Check for directives
    if (trimmedLine.startsWith("{") && trimmedLine.endsWith("}")) {
      const directive = trimmedLine.slice(1, -1).trim();

      // Comment directive: {comment: ...} or {c: ...}
      const commentMatch = directive.match(/^(?:comment|c):\s*(.+)$/i);
      if (commentMatch) {
        parsedLines.push({ type: "comment", text: commentMatch[1] });
        continue;
      }

      // Start of chorus
      if (directive.match(/^(?:start_of_chorus|soc)$/i)) {
        inChorus = true;
        parsedLines.push({ type: "chorus_start" });
        continue;
      }

      // End of chorus
      if (directive.match(/^(?:end_of_chorus|eoc)$/i)) {
        inChorus = false;
        parsedLines.push({ type: "chorus_end" });
        continue;
      }

      // Skip other directives (title, artist, etc.)
      continue;
    }

    // Parse chords in [brackets]
    const chordRegex = /\[([^\]]+)\]/g;
    let lyrics = "";
    let chords = "";
    let lastIndex = 0;
    let match;

    while ((match = chordRegex.exec(line)) !== null) {
      // Add spaces to align chord with position in lyrics
      const textBefore = line.substring(lastIndex, match.index);
      lyrics += textBefore;

      // Pad chords to align with current position
      while (chords.length < lyrics.length) {
        chords += " ";
      }
      chords += match[1] + " ";

      lastIndex = match.index + match[0].length;
    }

    // Add remaining text after last chord
    lyrics += line.substring(lastIndex);

    parsedLines.push({ type: "line", chords: chords.trimEnd(), lyrics, inChorus });
  }

  // Trim empty lines from start
  while (parsedLines.length > 0) {
    const firstLine = parsedLines[0];
    if (firstLine.type === "line" && !firstLine.chords && !firstLine.lyrics.trim()) {
      parsedLines.shift();
    } else {
      break;
    }
  }

  // Trim empty lines from end
  while (parsedLines.length > 0) {
    const lastLine = parsedLines[parsedLines.length - 1];
    if (lastLine.type === "line" && !lastLine.chords && !lastLine.lyrics.trim()) {
      parsedLines.pop();
    } else {
      break;
    }
  }

  return parsedLines;
}

export default function SongDetail() {
  const params = useParams();
  const router = useRouter();
  const [song, setSong] = useState<Song | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { setYoutubeUrl } = useYouTube();
  const { isScrolling, scrollSpeed, setShowAutoscroll, setIsScrolling } = useAutoscroll();
  const { setShowMetronome } = useMetronomeContext();
  const scrollRef = useRef<number | null>(null);
  const [isPlaylistModalOpen, setIsPlaylistModalOpen] = useState(false);

  useEffect(() => {
    if (params.id) {
      fetchSong(params.id as string);
    }
  }, [params.id]);

  // Set YouTube URL and show controls when song loads, clear on unmount
  useEffect(() => {
    setShowAutoscroll(true);
    setShowMetronome(true);
    if (song?.youtube_url) {
      setYoutubeUrl(song.youtube_url);
    } else {
      setYoutubeUrl(null);
    }

    return () => {
      setYoutubeUrl(null);
      setShowAutoscroll(false);
      setShowMetronome(false);
      setIsScrolling(false);
    };
  }, [song?.youtube_url, setYoutubeUrl, setShowAutoscroll, setShowMetronome, setIsScrolling]);

  // Autoscroll effect
  useEffect(() => {
    if (isScrolling) {
      const speedMap: Record<number, number> = {
        1: 0.1,
        2: 0.25,
        3: 0.5,
      };
      const pixelsPerFrame = speedMap[scrollSpeed] || 0.25;
      let accumulator = 0;

      // Find the scrollable container (main element with overflow-y-auto)
      const scrollContainer = document.querySelector("main");

      const scroll = () => {
        accumulator += pixelsPerFrame;
        if (accumulator >= 1) {
          const scrollAmount = Math.floor(accumulator);
          accumulator -= scrollAmount;
          if (scrollContainer) {
            scrollContainer.scrollBy(0, scrollAmount);
          } else {
            window.scrollBy(0, scrollAmount);
          }
        }
        scrollRef.current = requestAnimationFrame(scroll);
      };

      scrollRef.current = requestAnimationFrame(scroll);

      return () => {
        if (scrollRef.current) {
          cancelAnimationFrame(scrollRef.current);
        }
      };
    }
  }, [isScrolling, scrollSpeed]);

  const fetchSong = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from("songs")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        console.error("Error fetching song:", error);
        setError("Song not found");
        return;
      }

      setSong(data);
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (newStatus: string) => {
    if (!song) return;

    // Optimistically update the UI
    setSong({ ...song, status: newStatus });

    try {
      const { error } = await supabase
        .from("songs")
        .update({ status: newStatus })
        .eq("id", song.id);

      if (error) {
        console.error("Error updating status:", error);
        // Revert on error
        setSong(song);
      }
    } catch (err) {
      console.error("Unexpected error:", err);
      setSong(song);
    }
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

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600 dark:text-gray-400">Loading song...</p>
        </div>
      </div>
    );
  }

  if (error || !song) {
    return (
      <div className="p-8">
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back
          </button>
        </div>
        <div className="flex flex-col items-center justify-center h-64">
          <Music className="text-gray-400 mb-4" size={48} />
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {error || "Song not found"}
          </p>
        </div>
      </div>
    );
  }

  const parsedContent = song.content ? parseChordPro(song.content) : [];

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Back Button */}
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Library
        </button>
      </div>

      {/* Song Header */}
      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow-lg p-8 mb-8">
        <div className="flex justify-between items-start mb-2">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            {song.title}
          </h1>
          <div className="flex space-x-2">
            <button
              onClick={() => setIsPlaylistModalOpen(true)}
              className="flex items-center space-x-2 px-4 py-2 bg-coral-500 text-white rounded-lg hover:bg-coral-600 transition-colors"
            >
              <ListPlus size={18} />
              <span>Add to Playlist</span>
            </button>
            <Link
              href={`/songs/${song.id}/edit`}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              <Pencil size={18} />
              <span>Edit</span>
            </Link>
          </div>
        </div>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
          {song.artist}
        </p>

        <div className="flex flex-wrap items-center gap-4 mb-4">
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
            <span>Difficulty:</span>
            <DifficultyStars difficulty={song.difficulty} />
          </div>
          {song.strumming_pattern && (
            <span className="text-gray-600 dark:text-gray-400">
              Pattern: {song.strumming_pattern}
            </span>
          )}
          {song.capo && (
            <span className="text-gray-600 dark:text-gray-400">
              Capo: {song.capo}
            </span>
          )}
        </div>

        {/* Status selector */}
        <div className="flex flex-wrap gap-2">
          {(["not_started", "learning", "good", "mastered"] as const).map((status) => (
            <button
              key={status}
              onClick={() => updateStatus(status)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                song.status === status
                  ? getStatusColor(status)
                  : "bg-gray-100 dark:bg-warmGray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              {getStatusLabel(status)}
            </button>
          ))}
        </div>

        {/* Mobile Controls - shown on narrow screens */}
        <SongControls />
      </div>

      {/* Song Content */}
      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow-lg p-8 mb-24">
        {parsedContent.length > 0 ? (
          <>
            {/* Mobile YouTube Player - shown only on mobile, above chords */}
            {song.youtube_url && getYouTubeEmbedUrl(song.youtube_url) && (
              <div className="lg:hidden mb-6">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Now Playing:</p>
                <div className="rounded-lg overflow-hidden w-full">
                  <iframe
                    className="w-full aspect-video"
                    src={getYouTubeEmbedUrl(song.youtube_url)!}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>
            )}

            {/* Chord Charts */}
            <ChordCharts
              chords={parsedContent
                .filter((line): line is { type: "line"; chords: string; lyrics: string; inChorus: boolean } =>
                  line.type === "line" && !!line.chords
                )
                .flatMap((line) => line.chords.trim().split(/\s+/).filter(Boolean))
              }
            />
            <div className="font-mono text-lg leading-relaxed">
            {parsedContent.map((line, index) => {
              if (line.type === "comment") {
                return (
                  <div
                    key={index}
                    className="mt-6 mb-3 text-lg font-bold text-gray-700 dark:text-gray-300 font-sans border-b border-gray-300 dark:border-gray-600 pb-2"
                  >
                    {line.text}
                  </div>
                );
              }

              if (line.type === "chorus_start") {
                return (
                  <div
                    key={index}
                    className="mt-4 mb-2 text-sm font-semibold text-coral-600 dark:text-coral-400 font-sans"
                  >
                    Chorus:
                  </div>
                );
              }

              if (line.type === "chorus_end") {
                return <div key={index} className="mb-4" />;
              }

              return (
                <div
                  key={index}
                  className={`mb-2 ${
                    line.inChorus
                      ? "pl-4 border-l-4 border-coral-400 dark:border-coral-600"
                      : ""
                  }`}
                >
                  {line.chords && (
                    <div className="text-coral-500 dark:text-coral-400 font-bold whitespace-pre">
                      {line.chords}
                    </div>
                  )}
                  <div className="text-gray-900 dark:text-white whitespace-pre">
                    {line.lyrics || "\u00A0"}
                  </div>
                </div>
              );
            })}
            </div>
          </>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 italic">
            No song content available.
          </p>
        )}
      </div>

      {/* Add to Playlist Modal */}
      <AddToPlaylistModal
        isOpen={isPlaylistModalOpen}
        onClose={() => setIsPlaylistModalOpen(false)}
        songId={song.id}
        songTitle={song.title}
      />
    </div>
  );
}
