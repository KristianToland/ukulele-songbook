"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { Plus, ListMusic, ChevronRight } from "lucide-react";

type Playlist = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  song_count: number;
};

export default function Playlists() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const fetchPlaylists = async () => {
    try {
      const { data, error } = await supabase
        .from("playlists")
        .select(`
          *,
          playlist_songs(count)
        `)
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching playlists:", error);
        return;
      }

      const playlistsWithCount = (data || []).map((playlist: any) => ({
        id: playlist.id,
        name: playlist.name,
        description: playlist.description,
        created_at: playlist.created_at,
        song_count: playlist.playlist_songs?.[0]?.count || 0,
      }));

      setPlaylists(playlistsWithCount);
    } catch (error) {
      console.error("Unexpected error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600 dark:text-gray-400">Loading playlists...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Playlists
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Create and manage your song collections
          </p>
        </div>
        <Link
          href="/playlists/new"
          className="flex items-center space-x-2 px-6 py-3 bg-coral-500 text-white rounded-lg hover:bg-coral-600 transition-colors"
        >
          <Plus size={20} />
          <span>New Playlist</span>
        </Link>
      </div>

      {/* Playlists List */}
      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            All Playlists ({playlists.length})
          </h2>
        </div>

        {playlists.length === 0 ? (
          <div className="p-12 text-center">
            <ListMusic className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No playlists yet. Create your first playlist!
            </p>
            <Link
              href="/playlists/new"
              className="inline-block mt-4 px-6 py-3 bg-coral-500 text-white rounded-lg hover:bg-coral-600 transition-colors"
            >
              Create Your First Playlist
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {playlists.map((playlist) => (
              <Link
                key={playlist.id}
                href={`/playlists/${playlist.id}`}
                className="block p-6 hover:bg-coral-50 dark:hover:bg-warmGray-600 transition-colors cursor-pointer"
              >
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <h3 className="text-xl font-heading text-gray-900 dark:text-white mb-1">
                      {playlist.name}
                    </h3>
                    {playlist.description && (
                      <p className="text-gray-600 dark:text-gray-400 mb-2">
                        {playlist.description}
                      </p>
                    )}
                    <p className="text-sm text-gray-500 dark:text-gray-500">
                      {playlist.song_count} {playlist.song_count === 1 ? "song" : "songs"}
                    </p>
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
