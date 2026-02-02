"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type YouTubeContextType = {
  youtubeUrl: string | null;
  setYoutubeUrl: (url: string | null) => void;
};

const YouTubeContext = createContext<YouTubeContextType | undefined>(undefined);

export function YouTubeProvider({ children }: { children: ReactNode }) {
  const [youtubeUrl, setYoutubeUrl] = useState<string | null>(null);

  return (
    <YouTubeContext.Provider value={{ youtubeUrl, setYoutubeUrl }}>
      {children}
    </YouTubeContext.Provider>
  );
}

export function useYouTube() {
  const context = useContext(YouTubeContext);
  if (context === undefined) {
    throw new Error("useYouTube must be used within a YouTubeProvider");
  }
  return context;
}

// Autoscroll context
type AutoscrollContextType = {
  isScrolling: boolean;
  setIsScrolling: (value: boolean) => void;
  scrollSpeed: number;
  setScrollSpeed: (value: number) => void;
  showAutoscroll: boolean;
  setShowAutoscroll: (value: boolean) => void;
};

const AutoscrollContext = createContext<AutoscrollContextType | undefined>(undefined);

export function AutoscrollProvider({ children }: { children: ReactNode }) {
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(2);
  const [showAutoscroll, setShowAutoscroll] = useState(false);

  return (
    <AutoscrollContext.Provider
      value={{
        isScrolling,
        setIsScrolling,
        scrollSpeed,
        setScrollSpeed,
        showAutoscroll,
        setShowAutoscroll,
      }}
    >
      {children}
    </AutoscrollContext.Provider>
  );
}

export function useAutoscroll() {
  const context = useContext(AutoscrollContext);
  if (context === undefined) {
    throw new Error("useAutoscroll must be used within an AutoscrollProvider");
  }
  return context;
}

// Metronome context
type MetronomeContextType = {
  showMetronome: boolean;
  setShowMetronome: (value: boolean) => void;
};

const MetronomeContext = createContext<MetronomeContextType | undefined>(undefined);

export function MetronomeProvider({ children }: { children: ReactNode }) {
  const [showMetronome, setShowMetronome] = useState(false);

  return (
    <MetronomeContext.Provider
      value={{
        showMetronome,
        setShowMetronome,
      }}
    >
      {children}
    </MetronomeContext.Provider>
  );
}

export function useMetronomeContext() {
  const context = useContext(MetronomeContext);
  if (context === undefined) {
    throw new Error("useMetronomeContext must be used within a MetronomeProvider");
  }
  return context;
}
