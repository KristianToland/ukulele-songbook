"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Plus, Search, Music, TrendingUp, BookOpen, Star, Circle, ChevronRight } from "lucide-react";
import LoadingSpinner from "@/components/LoadingSpinner";
import DifficultyStars from "@/components/DifficultyStars";

type Song = {
  id: string;
  title: string;
  artist: string;
  status: string;
  difficulty: number;
  strumming_pattern: string | null;
  created_at: string;
};

export default function Home() {
  const [songs, setSongs] = useState<Song[]>([]);
  const [filteredSongs, setFilteredSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("all");

  useEffect(() => {
    fetchSongs();
  }, []);

  useEffect(() => {
    filterSongs();
  }, [songs, searchQuery, statusFilter, difficultyFilter]);

  const fetchSongs = async () => {
    try {
      const { data, error } = await supabase
        .from("songs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching songs:", error);
        return;
      }

      setSongs(data || []);
      setFilteredSongs(data || []);
    } catch (error) {
      console.error("Unexpected error:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterSongs = () => {
    let filtered = [...songs];

    // Search by title or artist
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (song) =>
          song.title.toLowerCase().includes(query) ||
          song.artist.toLowerCase().includes(query)
      );
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((song) => song.status === statusFilter);
    }

    // Filter by difficulty
    if (difficultyFilter !== "all") {
      const difficulty = parseInt(difficultyFilter);
      filtered = filtered.filter((song) => song.difficulty === difficulty);
    }

    setFilteredSongs(filtered);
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

  const stats = {
    total: songs.length,
    mastered: songs.filter((s) => s.status === "mastered").length,
    good: songs.filter((s) => s.status === "good").length,
    learning: songs.filter((s) => s.status === "learning").length,
    notStarted: songs.filter((s) => s.status === "not_started").length,
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner message="Loading songs..." />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-heading text-gray-900 dark:text-white mb-2">
            Song Library
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Manage and practice your song collection
          </p>
        </div>
        <Link
          href="/songs/new"
          className="flex items-center space-x-2 px-6 py-3 bg-coral-500 text-white rounded-lg hover:bg-coral-600 transition-colors"
        >
          <Plus size={20} />
          <span>Add New Song</span>
        </Link>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <button
          onClick={() => setStatusFilter("all")}
          className={`bg-white dark:bg-warmGray-700 rounded-lg shadow p-6 text-left transition-all hover:shadow-lg cursor-pointer ${
            statusFilter === "all"
              ? "ring-2 ring-coral-400 dark:ring-coral-300"
              : ""
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Songs</p>
              <p className="text-3xl font-bold text-coral-500">
                {stats.total}
              </p>
            </div>
            <Music className="text-coral-500 flex-shrink-0" size={32} />
          </div>
        </button>

        <button
          onClick={() =>
            setStatusFilter(statusFilter === "mastered" ? "all" : "mastered")
          }
          className={`bg-white dark:bg-warmGray-700 rounded-lg shadow p-6 text-left transition-all hover:shadow-lg cursor-pointer ${
            statusFilter === "mastered"
              ? "ring-2 ring-ochre-500 dark:ring-ochre-500"
              : ""
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-gray-600 dark:text-gray-400">Mastered</p>
              <p className="text-3xl font-bold text-ochre-500">{stats.mastered}</p>
            </div>
            <Star className="text-ochre-500 flex-shrink-0" size={32} />
          </div>
        </button>

        <button
          onClick={() => setStatusFilter(statusFilter === "good" ? "all" : "good")}
          className={`bg-white dark:bg-warmGray-700 rounded-lg shadow p-6 text-left transition-all hover:shadow-lg cursor-pointer ${
            statusFilter === "good"
              ? "ring-2 ring-sage-500 dark:ring-sage-500"
              : ""
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-gray-600 dark:text-gray-400">Good</p>
              <p className="text-3xl font-bold text-sage-500">{stats.good}</p>
            </div>
            <TrendingUp className="text-sage-500 flex-shrink-0" size={32} />
          </div>
        </button>

        <button
          onClick={() =>
            setStatusFilter(statusFilter === "learning" ? "all" : "learning")
          }
          className={`bg-white dark:bg-warmGray-700 rounded-lg shadow p-6 text-left transition-all hover:shadow-lg cursor-pointer ${
            statusFilter === "learning"
              ? "ring-2 ring-mauve-500 dark:ring-mauve-500"
              : ""
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-gray-600 dark:text-gray-400">Learning</p>
              <p className="text-3xl font-bold text-mauve-500">{stats.learning}</p>
            </div>
            <BookOpen className="text-mauve-500 flex-shrink-0" size={32} />
          </div>
        </button>

        <button
          onClick={() =>
            setStatusFilter(statusFilter === "not_started" ? "all" : "not_started")
          }
          className={`bg-white dark:bg-warmGray-700 rounded-lg shadow p-6 text-left transition-all hover:shadow-lg cursor-pointer ${
            statusFilter === "not_started"
              ? "ring-2 ring-stone-500 dark:ring-stone-500"
              : ""
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm text-gray-600 dark:text-gray-400">Not Started</p>
              <p className="text-3xl font-bold text-stone-500 dark:text-stone-500">
                {stats.notStarted}
              </p>
            </div>
            <Circle className="text-stone-500 flex-shrink-0" size={32} />
          </div>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Search
            </label>
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search by title or artist..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Statuses</option>
              <option value="mastered">Mastered</option>
              <option value="good">Good</option>
              <option value="learning">Learning</option>
              <option value="not_started">Not Started</option>
            </select>
          </div>

          {/* Difficulty Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Difficulty
            </label>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Difficulties</option>
              <option value="1">1 - Beginner</option>
              <option value="2">2 - Easy</option>
              <option value="3">3 - Intermediate</option>
              <option value="4">4 - Advanced</option>
              <option value="5">5 - Expert</option>
            </select>
          </div>
        </div>
      </div>

      {/* Songs List */}
      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-heading text-gray-900 dark:text-white">
            Songs ({filteredSongs.length})
          </h2>
        </div>

        {filteredSongs.length === 0 ? (
          <div className="p-12 text-center">
            <Music className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              {songs.length === 0
                ? "No songs yet. Add your first song!"
                : "No songs match your filters."}
            </p>
            {songs.length === 0 && (
              <Link
                href="/songs/new"
                className="inline-block mt-4 px-6 py-3 bg-coral-500 text-white rounded-lg hover:bg-coral-600 transition-colors"
              >
                Add Your First Song
              </Link>
            )}
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filteredSongs.map((song) => (
              <Link
                key={song.id}
                href={`/songs/${song.id}`}
                className="block p-6 hover:bg-coral-50 dark:hover:bg-warmGray-600 transition-colors cursor-pointer"
              >
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <h3 className="text-xl font-heading text-gray-900 dark:text-white mb-1">
                      {song.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-3">
                      {song.artist}
                    </p>
                    <div className="flex items-center space-x-4">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                          song.status
                        )}`}
                      >
                        {getStatusLabel(song.status)}
                      </span>
                      <DifficultyStars difficulty={song.difficulty} />
                      {song.strumming_pattern && (
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Pattern: {song.strumming_pattern}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="text-gray-400 dark:text-gray-500 ml-4" size={24} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
