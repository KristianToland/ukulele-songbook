"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  Settings,
  User,
  Menu,
  X,
  ListMusic,
  Music2
} from "lucide-react";
import { useState } from "react";
import { useYouTube, useAutoscroll, useMetronomeContext } from "@/lib/YouTubeContext";
import { Play, Pause } from "lucide-react";
import MetronomeControls from "./MetronomeControls";
import Logo from "./Logo";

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

const navigation = [
  { name: "Home", href: "/", icon: Home },
  { name: "Playlists", href: "/playlists", icon: ListMusic },
  { name: "Chords", href: "/chords", icon: Music2 },
  { name: "Profile", href: "/profile", icon: User },
  { name: "Settings", href: "/settings", icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { youtubeUrl } = useYouTube();
  const embedUrl = youtubeUrl ? getYouTubeEmbedUrl(youtubeUrl) : null;
  const { isScrolling, setIsScrolling, scrollSpeed, setScrollSpeed, showAutoscroll } = useAutoscroll();
  const { showMetronome } = useMetronomeContext();

  return (
    <>
      {/* Mobile menu button */}
      <button
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-md bg-coral-500 dark:bg-warmGray-800 text-white"
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        aria-label="Toggle menu"
      >
        {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 bg-coral-100 dark:bg-warmGray-950 text-gray-800 dark:text-white overflow-hidden
          transform transition-transform duration-300 ease-in-out
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Logo/Brand */}
          <div className="p-4 border-b border-coral-200 dark:border-warmGray-800">
            <Logo />
          </div>

          {/* Navigation */}
          <nav className="p-2 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`
                    flex items-center space-x-2 px-3 py-2 rounded-lg text-sm
                    transition-colors duration-200
                    ${
                      isActive
                        ? "bg-coral-500 text-white"
                        : "text-coral-700 dark:text-gray-300 hover:bg-coral-200 dark:hover:bg-warmGray-800 hover:text-coral-800 dark:hover:text-white"
                    }
                  `}
                >
                  <Icon size={18} />
                  <span className="font-medium">{item.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Spacer to push controls to bottom */}
          <div className="flex-1" />

          {/* Autoscroll Controls */}
          {showAutoscroll && (
            <div className="p-4 border-t border-coral-200 dark:border-warmGray-800">
              <p className="text-sm text-coral-700 dark:text-gray-400 mb-2">Autoscroll:</p>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setIsScrolling(!isScrolling)}
                  className={`p-2 rounded-full transition-colors ${
                    isScrolling
                      ? "bg-coral-500 text-white"
                      : "bg-coral-200 dark:bg-warmGray-700 text-coral-700 dark:text-gray-300 hover:bg-coral-300 dark:hover:bg-warmGray-600"
                  }`}
                  aria-label={isScrolling ? "Pause autoscroll" : "Start autoscroll"}
                >
                  {isScrolling ? <Pause size={18} /> : <Play size={18} />}
                </button>
                <div className="flex space-x-1">
                  {[1, 2, 3].map((speed) => (
                    <button
                      key={speed}
                      onClick={() => setScrollSpeed(speed)}
                      className={`w-7 h-7 rounded text-sm font-medium transition-colors ${
                        scrollSpeed === speed
                          ? "bg-coral-500 text-white"
                          : "bg-coral-200 dark:bg-warmGray-700 text-coral-700 dark:text-gray-300 hover:bg-coral-300 dark:hover:bg-warmGray-600"
                      }`}
                    >
                      {speed}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Metronome Controls */}
          {showMetronome && <MetronomeControls />}

          {/* YouTube Player - hidden on mobile, shown on lg screens */}
          {embedUrl && (
            <div className="hidden lg:block p-4 border-t border-coral-200 dark:border-warmGray-800">
              <p className="text-xs text-coral-700 dark:text-gray-400 mb-1">Now Playing:</p>
              <div className="rounded-lg overflow-hidden w-full">
                <iframe
                  className="w-full aspect-video"
                  src={embedUrl}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
}
