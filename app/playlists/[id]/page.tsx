"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, ListMusic, Pencil, Music } from "lucide-react";

type Song = {
  id: string;
  title: string;
  artist: string;
  status: string;
  difficulty: number;
};

type PlaylistSong = {
  id: string;
  position: number;
  song: Song;
};

type Playlist = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  playlist_songs: PlaylistSong[];
};

export default function PlaylistDetail() {
  const params = useParams();
  const router = useRouter();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      fetchPlaylist(params.id as string);
    }
  }, [params.id]);

  const fetchPlaylist = async (id: string) => {
    try {
      const { data, error } = await supabase
        .from("playlists")
        .select(`
          *,
          playlist_songs(
            id,
            position,
            song:songs(id, title, artist, status, difficulty)
          )
        `)
        .eq("id", id)
        .single();

      if (error) {
        console.error("Error fetching playlist:", error);
        setError("Playlist not found");
        return;
      }

      // Sort playlist_songs by position
      if (data.playlist_songs) {
        data.playlist_songs.sort((a: PlaylistSong, b: PlaylistSong) => a.position - b.position);
      }

      setPlaylist(data);
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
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
          <p className="text-gray-600 dark:text-gray-400">Loading playlist...</p>
        </div>
      </div>
    );
  }

  if (error || !playlist) {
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
          <ListMusic className="text-gray-400 mb-4" size={48} />
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            {error || "Playlist not found"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Back Button */}
      <div className="mb-6">
        <button
          onClick={() => router.push("/playlists")}
          className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Playlists
        </button>
      </div>

      {/* Playlist Header */}
      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow-lg p-8 mb-8">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
              {playlist.name}
            </h1>
            {playlist.description && (
              <p className="text-lg text-gray-600 dark:text-gray-400">
                {playlist.description}
              </p>
            )}
          </div>
          <Link
            href={`/playlists/${playlist.id}/edit`}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-200 dark:bg-warmGray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            <Pencil size={18} />
            <span>Edit</span>
          </Link>
        </div>
        <p className="text-gray-500 dark:text-gray-500">
          {playlist.playlist_songs.length} {playlist.playlist_songs.length === 1 ? "song" : "songs"}
        </p>
      </div>

      {/* Songs List */}
      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow-lg">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Songs
          </h2>
        </div>

        {playlist.playlist_songs.length === 0 ? (
          <div className="p-12 text-center">
            <Music className="mx-auto text-gray-400 mb-4" size={48} />
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No songs in this playlist yet.
            </p>
            <Link
              href={`/playlists/${playlist.id}/edit`}
              className="inline-block mt-4 px-6 py-3 bg-coral-500 text-white rounded-lg hover:bg-coral-600 transition-colors"
            >
              Add Songs
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {playlist.playlist_songs.map((playlistSong, index) => (
              <Link
                key={playlistSong.id}
                href={`/songs/${playlistSong.song.id}`}
                className="flex items-center p-4 hover:bg-coral-50 dark:hover:bg-warmGray-600 transition-colors"
              >
                <span className="w-8 text-gray-400 dark:text-gray-500 font-medium">
                  {index + 1}.
                </span>
                <div className="flex-1 ml-2">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {playlistSong.song.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {playlistSong.song.artist}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    playlistSong.song.status
                  )}`}
                >
                  {getStatusLabel(playlistSong.song.status)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
