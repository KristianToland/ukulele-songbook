"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { ArrowLeft, Plus, Save, Trash2 } from "lucide-react";
import PlaylistSongItem from "@/components/PlaylistSongItem";
import AddSongToPlaylistModal from "@/components/AddSongToPlaylistModal";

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
  playlist_songs: PlaylistSong[];
};

export default function EditPlaylist() {
  const params = useParams();
  const router = useRouter();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [songs, setSongs] = useState<PlaylistSong[]>([]);
  const [hasChanges, setHasChanges] = useState(false);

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

      // Sort by position
      const sortedSongs = (data.playlist_songs || []).sort(
        (a: PlaylistSong, b: PlaylistSong) => a.position - b.position
      );

      setPlaylist(data);
      setFormData({
        name: data.name,
        description: data.description || "",
      });
      setSongs(sortedSongs);
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setHasChanges(true);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const newSongs = [...songs];
    [newSongs[index - 1], newSongs[index]] = [newSongs[index], newSongs[index - 1]];
    setSongs(newSongs);
    setHasChanges(true);
  };

  const handleMoveDown = (index: number) => {
    if (index === songs.length - 1) return;
    const newSongs = [...songs];
    [newSongs[index], newSongs[index + 1]] = [newSongs[index + 1], newSongs[index]];
    setSongs(newSongs);
    setHasChanges(true);
  };

  const handleRemove = async (index: number) => {
    const songToRemove = songs[index];

    // Remove from database
    const { error } = await supabase
      .from("playlist_songs")
      .delete()
      .eq("id", songToRemove.id);

    if (error) {
      console.error("Error removing song:", error);
      return;
    }

    // Remove from local state
    const newSongs = songs.filter((_, i) => i !== index);
    setSongs(newSongs);
    setHasChanges(true);
  };

  const handleAddSongs = async (songIds: string[]) => {
    if (!playlist || songIds.length === 0) return;

    const startPosition = songs.length;
    const newPlaylistSongs = songIds.map((songId, index) => ({
      playlist_id: playlist.id,
      song_id: songId,
      position: startPosition + index,
    }));

    const { data, error } = await supabase
      .from("playlist_songs")
      .insert(newPlaylistSongs)
      .select(`
        id,
        position,
        song:songs(id, title, artist, status, difficulty)
      `);

    if (error) {
      console.error("Error adding songs:", error);
      return;
    }

    // Transform the data to match PlaylistSong type
    const newSongs = (data as unknown as PlaylistSong[]) || [];
    setSongs([...songs, ...newSongs]);
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!playlist) return;
    setSaving(true);

    try {
      // Update playlist details
      const { error: playlistError } = await supabase
        .from("playlists")
        .update({
          name: formData.name,
          description: formData.description || null,
        })
        .eq("id", playlist.id);

      if (playlistError) {
        console.error("Error updating playlist:", playlistError);
        setError("Failed to save playlist");
        return;
      }

      // Update song positions
      const updates = songs.map((song, index) => ({
        id: song.id,
        playlist_id: playlist.id,
        song_id: song.song.id,
        position: index,
      }));

      for (const update of updates) {
        const { error } = await supabase
          .from("playlist_songs")
          .update({ position: update.position })
          .eq("id", update.id);

        if (error) {
          console.error("Error updating song position:", error);
        }
      }

      setHasChanges(false);
      router.push(`/playlists/${playlist.id}`);
    } catch (err) {
      console.error("Unexpected error:", err);
      setError("Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!playlist) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${playlist.name}"? This cannot be undone.`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("playlists")
      .delete()
      .eq("id", playlist.id);

    if (error) {
      console.error("Error deleting playlist:", error);
      setError("Failed to delete playlist");
      return;
    }

    router.push("/playlists");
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
          onClick={() => router.push(`/playlists/${playlist.id}`)}
          className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          <ArrowLeft size={20} className="mr-2" />
          Back to Playlist
        </button>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          Edit Playlist
        </h1>
        <div className="flex space-x-3">
          <button
            onClick={handleDelete}
            className="flex items-center space-x-2 px-4 py-2 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          >
            <Trash2 size={18} />
            <span>Delete</span>
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !hasChanges}
            className="flex items-center space-x-2 px-4 py-2 bg-coral-500 text-white rounded-lg hover:bg-coral-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Save size={18} />
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>
      </div>

      {/* Playlist Details Form */}
      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow-lg p-6 mb-8">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Playlist Details
        </h2>
        <div className="space-y-4">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
            />
          </div>
          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              Description (optional)
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-coral-400 focus:border-transparent bg-white dark:bg-warmGray-700 text-gray-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Songs List */}
      <div className="bg-white dark:bg-warmGray-700 rounded-lg shadow-lg">
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Songs ({songs.length})
          </h2>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-coral-500 text-white rounded-lg hover:bg-coral-600 transition-colors"
          >
            <Plus size={18} />
            <span>Add Songs</span>
          </button>
        </div>

        {songs.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-600 dark:text-gray-400 text-lg mb-4">
              No songs in this playlist yet.
            </p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-6 py-3 bg-coral-500 text-white rounded-lg hover:bg-coral-600 transition-colors"
            >
              Add Your First Song
            </button>
          </div>
        ) : (
          <div>
            {songs.map((playlistSong, index) => (
              <PlaylistSongItem
                key={playlistSong.id}
                song={playlistSong.song}
                position={index + 1}
                isFirst={index === 0}
                isLast={index === songs.length - 1}
                onMoveUp={() => handleMoveUp(index)}
                onMoveDown={() => handleMoveDown(index)}
                onRemove={() => handleRemove(index)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Add Song Modal */}
      <AddSongToPlaylistModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddSongs}
        existingSongIds={songs.map((s) => s.song.id)}
      />
    </div>
  );
}
