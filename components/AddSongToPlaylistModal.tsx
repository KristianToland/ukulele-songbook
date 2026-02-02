"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { X, Search, Plus, Check } from "lucide-react";

type Song = {
  id: string;
  title: string;
  artist: string;
  status: string;
};

type AddSongToPlaylistModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (songIds: string[]) => void;
  existingSongIds: string[];
};

export default function AddSongToPlaylistModal({
  isOpen,
  onClose,
  onAdd,
  existingSongIds,
}: AddSongToPlaylistModalProps) {
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSongIds, setSelectedSongIds] = useState<string[]>([]);

  useEffect(() => {
    if (isOpen) {
      fetchSongs();
      setSelectedSongIds([]);
      setSearchQuery("");
    }
  }, [isOpen]);

  const fetchSongs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("songs")
        .select("id, title, artist, status")
        .order("title");

      if (error) {
        console.error("Error fetching songs:", error);
        return;
      }

      setSongs(data || []);
    } catch (error) {
      console.error("Unexpected error:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredSongs = songs.filter((song) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query);
    const notAlreadyInPlaylist = !existingSongIds.includes(song.id);
    return matchesSearch && notAlreadyInPlaylist;
  });

  const toggleSong = (songId: string) => {
    setSelectedSongIds((prev) =>
      prev.includes(songId)
        ? prev.filter((id) => id !== songId)
        : [...prev, songId]
    );
  };

  const handleAdd = () => {
    onAdd(selectedSongIds);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black bg-opacity-50"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-warmGray-700 rounded-lg shadow-xl w-full max-w-lg mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Add Songs
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-coral-100 dark:hover:bg-warmGray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search songs..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>

        {/* Song list */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              Loading songs...
            </div>
          ) : filteredSongs.length === 0 ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              {searchQuery
                ? "No songs match your search"
                : "All songs are already in this playlist"}
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {filteredSongs.map((song) => {
                const isSelected = selectedSongIds.includes(song.id);
                return (
                  <button
                    key={song.id}
                    onClick={() => toggleSong(song.id)}
                    className={`w-full flex items-center p-4 text-left transition-colors ${
                      isSelected
                        ? "bg-coral-50 dark:bg-coral-600/20"
                        : "hover:bg-coral-50 dark:hover:bg-warmGray-600"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded border-2 mr-3 flex items-center justify-center transition-colors ${
                        isSelected
                          ? "border-coral-500 bg-coral-500"
                          : "border-gray-300 dark:border-gray-600"
                      }`}
                    >
                      {isSelected && <Check size={16} className="text-white" />}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {song.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {song.artist}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700">
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {selectedSongIds.length} song{selectedSongIds.length !== 1 ? "s" : ""}{" "}
            selected
          </span>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-coral-50 dark:hover:bg-warmGray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleAdd}
              disabled={selectedSongIds.length === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-coral-500 text-white rounded-lg hover:bg-coral-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <Plus size={18} />
              <span>Add Songs</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
