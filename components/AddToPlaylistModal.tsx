"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { X, Check, ListMusic, Plus } from "lucide-react";
import Link from "next/link";

type Playlist = {
  id: string;
  name: string;
  description: string | null;
  hasSong: boolean;
};

type AddToPlaylistModalProps = {
  isOpen: boolean;
  onClose: () => void;
  songId: string;
  songTitle: string;
};

export default function AddToPlaylistModal({
  isOpen,
  onClose,
  songId,
  songTitle,
}: AddToPlaylistModalProps) {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchPlaylists();
    }
  }, [isOpen, songId]);

  const fetchPlaylists = async () => {
    setLoading(true);
    try {
      // Fetch all playlists
      const { data: playlistsData, error: playlistsError } = await supabase
        .from("playlists")
        .select("id, name, description")
        .order("name");

      if (playlistsError) {
        console.error("Error fetching playlists:", playlistsError);
        return;
      }

      // Fetch which playlists contain this song
      const { data: playlistSongsData, error: playlistSongsError } = await supabase
        .from("playlist_songs")
        .select("playlist_id")
        .eq("song_id", songId);

      if (playlistSongsError) {
        console.error("Error fetching playlist songs:", playlistSongsError);
        return;
      }

      const playlistIdsWithSong = new Set(
        (playlistSongsData || []).map((ps) => ps.playlist_id)
      );

      const playlistsWithStatus = (playlistsData || []).map((playlist) => ({
        ...playlist,
        hasSong: playlistIdsWithSong.has(playlist.id),
      }));

      setPlaylists(playlistsWithStatus);
    } catch (error) {
      console.error("Unexpected error:", error);
    } finally {
      setLoading(false);
    }
  };

  const togglePlaylist = async (playlist: Playlist) => {
    setSaving(playlist.id);

    try {
      if (playlist.hasSong) {
        // Remove from playlist
        const { error } = await supabase
          .from("playlist_songs")
          .delete()
          .eq("playlist_id", playlist.id)
          .eq("song_id", songId);

        if (error) {
          console.error("Error removing from playlist:", error);
          return;
        }
      } else {
        // Get the max position in this playlist
        const { data: maxPositionData } = await supabase
          .from("playlist_songs")
          .select("position")
          .eq("playlist_id", playlist.id)
          .order("position", { ascending: false })
          .limit(1)
          .single();

        const newPosition = maxPositionData ? maxPositionData.position + 1 : 0;

        // Add to playlist
        const { error } = await supabase.from("playlist_songs").insert({
          playlist_id: playlist.id,
          song_id: songId,
          position: newPosition,
        });

        if (error) {
          console.error("Error adding to playlist:", error);
          return;
        }
      }

      // Update local state
      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlist.id ? { ...p, hasSong: !p.hasSong } : p
        )
      );
    } catch (error) {
      console.error("Unexpected error:", error);
    } finally {
      setSaving(null);
    }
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
      <div className="relative bg-white dark:bg-warmGray-700 rounded-lg shadow-xl w-full max-w-md mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Add to Playlist
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {songTitle}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 rounded-lg hover:bg-coral-100 dark:hover:bg-warmGray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Playlist list */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
              Loading playlists...
            </div>
          ) : playlists.length === 0 ? (
            <div className="p-8 text-center">
              <ListMusic className="mx-auto text-gray-400 mb-4" size={48} />
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                No playlists yet.
              </p>
              <Link
                href="/playlists/new"
                className="inline-flex items-center space-x-2 px-4 py-2 bg-coral-500 text-white rounded-lg hover:bg-coral-600 transition-colors"
                onClick={onClose}
              >
                <Plus size={18} />
                <span>Create Playlist</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {playlists.map((playlist) => (
                <button
                  key={playlist.id}
                  onClick={() => togglePlaylist(playlist)}
                  disabled={saving === playlist.id}
                  className={`w-full flex items-center p-4 text-left transition-colors ${
                    playlist.hasSong
                      ? "bg-coral-50 dark:bg-coral-600/20"
                      : "hover:bg-coral-50 dark:hover:bg-warmGray-600"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded border-2 mr-3 flex items-center justify-center transition-colors ${
                      playlist.hasSong
                        ? "border-coral-500 bg-coral-500"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    {saving === playlist.id ? (
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : playlist.hasSong ? (
                      <Check size={16} className="text-white" />
                    ) : null}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {playlist.name}
                    </h3>
                    {playlist.description && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                        {playlist.description}
                      </p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700">
          <Link
            href="/playlists/new"
            className="text-coral-500 dark:text-coral-400 hover:underline text-sm"
            onClick={onClose}
          >
            Create new playlist
          </Link>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
