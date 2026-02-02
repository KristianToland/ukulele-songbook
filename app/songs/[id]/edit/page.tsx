"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft } from "lucide-react";

type Status = "mastered" | "good" | "learning" | "not_started";

export default function EditSong() {
  const params = useParams();
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    artist: "",
    strumming_pattern: "",
    capo: "",
    status: "not_started" as Status,
    difficulty: 3,
    song_content: "",
    youtube_url: "",
  });

  useEffect(() => {
    if (params.id) {
      fetchSong(params.id as string);
    }
  }, [params.id]);

  const fetchSong = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from("songs")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        console.error("Error fetching song:", error);
        setErrorMessage("Song not found");
        return;
      }

      setFormData({
        title: data.title || "",
        artist: data.artist || "",
        strumming_pattern: data.strumming_pattern || "",
        capo: data.capo || "",
        status: data.status || "not_started",
        difficulty: data.difficulty || 3,
        song_content: data.content || "",
        youtube_url: data.youtube_url || "",
      });
    } catch (err) {
      console.error("Unexpected error:", err);
      setErrorMessage("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const { error } = await supabase
        .from("songs")
        .update({
          title: formData.title,
          artist: formData.artist,
          strumming_pattern: formData.strumming_pattern,
          capo: formData.capo || null,
          status: formData.status,
          difficulty: formData.difficulty,
          content: formData.song_content,
          youtube_url: formData.youtube_url || null,
        })
        .eq("id", params.id);

      if (error) {
        console.error("Error updating song:", error);
        setErrorMessage(`Failed to update song: ${error.message}`);
        setIsSubmitting(false);
        return;
      }

      router.push(`/songs/${params.id}`);
    } catch (error) {
      console.error("Unexpected error:", error);
      const errorMsg = error instanceof Error ? error.message : String(error);
      setErrorMessage(`Unexpected error: ${errorMsg}`);
      setIsSubmitting(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleDifficultyChange = (value: number) => {
    setFormData((prev) => ({
      ...prev,
      difficulty: value,
    }));
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600 dark:text-gray-400">Loading song...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="mb-6">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back
        </button>
      </div>

      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Edit Song
        </h1>

        {errorMessage && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-700 text-red-700 dark:text-red-200 rounded-lg">
            <p className="font-semibold">Error:</p>
            <pre className="mt-2 text-sm whitespace-pre-wrap">{errorMessage}</pre>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label
              htmlFor="title"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Title *
            </label>
            <input
              type="text"
              id="title"
              name="title"
              required
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
              placeholder="Enter song title"
            />
          </div>

          {/* Artist */}
          <div>
            <label
              htmlFor="artist"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Artist *
            </label>
            <input
              type="text"
              id="artist"
              name="artist"
              required
              value={formData.artist}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
              placeholder="Enter artist name"
            />
          </div>

          {/* Strumming Pattern */}
          <div>
            <label
              htmlFor="strumming_pattern"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Strumming Pattern
            </label>
            <input
              type="text"
              id="strumming_pattern"
              name="strumming_pattern"
              value={formData.strumming_pattern}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
              placeholder="e.g., D D U U D U"
            />
          </div>

          {/* Capo */}
          <div>
            <label
              htmlFor="capo"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Capo
            </label>
            <input
              type="text"
              id="capo"
              name="capo"
              value={formData.capo}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
              placeholder="e.g., 2nd fret"
            />
          </div>

          {/* YouTube URL */}
          <div>
            <label
              htmlFor="youtube_url"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              YouTube URL (optional)
            </label>
            <input
              type="url"
              id="youtube_url"
              name="youtube_url"
              value={formData.youtube_url}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </div>

          {/* Status */}
          <div>
            <label
              htmlFor="status"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Status *
            </label>
            <select
              id="status"
              name="status"
              required
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
            >
              <option value="not_started">Not Started</option>
              <option value="learning">Learning</option>
              <option value="good">Good</option>
              <option value="mastered">Mastered</option>
            </select>
          </div>

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Difficulty: {formData.difficulty} / 5
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="1"
                max="5"
                value={formData.difficulty}
                onChange={(e) => handleDifficultyChange(parseInt(e.target.value))}
                className="flex-1 h-2 bg-gray-200 dark:bg-warmGray-700 rounded-lg appearance-none cursor-pointer accent-honey-600"
              />
              <div className="flex space-x-1">
                {[1, 2, 3, 4, 5].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => handleDifficultyChange(level)}
                    className={`w-10 h-10 rounded-lg font-semibold transition-colors ${
                      formData.difficulty === level
                        ? "bg-coral-500 text-white"
                        : "bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Song Content */}
          <div>
            <label
              htmlFor="song_content"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Song Content (ChordPro format) *
            </label>
            <textarea
              id="song_content"
              name="song_content"
              required
              value={formData.song_content}
              onChange={handleChange}
              rows={20}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white font-mono text-sm"
              placeholder="Enter song content in ChordPro format..."
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-4 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-coral-50 dark:hover:bg-warmGray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-coral-500 text-white rounded-lg hover:bg-coral-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isSubmitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
