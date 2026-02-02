"use client";

import { useState, useEffect, useRef, useCallback } from "react";

const MIN_BPM = 40;
const MAX_BPM = 220;
const DEFAULT_BPM = 100;
const DEFAULT_BEATS = 4;

export function useMetronome() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [bpm, setBpmState] = useState(DEFAULT_BPM);
  const [beatsPerMeasure, setBeatsPerMeasure] = useState(DEFAULT_BEATS);
  const [currentBeat, setCurrentBeat] = useState(0);

  const audioContextRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<number | null>(null);
  const nextNoteTimeRef = useRef<number>(0);

  // Initialize AudioContext lazily (must be triggered by user interaction)
  const getAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext ||
        (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    // Resume if suspended (browser autoplay policy)
    if (audioContextRef.current.state === "suspended") {
      audioContextRef.current.resume();
    }
    return audioContextRef.current;
  }, []);

  // Play a click sound
  const playClick = useCallback(() => {
    const audioContext = getAudioContext();

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Click sound settings
    oscillator.frequency.value = 800;
    oscillator.type = "sine";

    // Quick attack and decay for a "click" sound
    const now = audioContext.currentTime;
    gainNode.gain.setValueAtTime(0.5, now);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    oscillator.start(now);
    oscillator.stop(now + 0.05);

    // Cycle through beats
    setCurrentBeat((prev) => (prev + 1) % beatsPerMeasure);
  }, [getAudioContext, beatsPerMeasure]);

  // Start the metronome
  const start = useCallback(() => {
    if (isPlaying) return;

    const audioContext = getAudioContext();
    nextNoteTimeRef.current = audioContext.currentTime;
    setIsPlaying(true);
  }, [isPlaying, getAudioContext]);

  // Stop the metronome
  const stop = useCallback(() => {
    setIsPlaying(false);
    setCurrentBeat(0);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Toggle play/pause
  const toggle = useCallback(() => {
    if (isPlaying) {
      stop();
    } else {
      start();
    }
  }, [isPlaying, start, stop]);

  // Set BPM with bounds checking
  const setBpm = useCallback((newBpm: number) => {
    const clampedBpm = Math.max(MIN_BPM, Math.min(MAX_BPM, newBpm));
    setBpmState(clampedBpm);
  }, []);

  // Increment/decrement BPM
  const incrementBpm = useCallback((amount: number = 5) => {
    setBpmState((prev) => Math.max(MIN_BPM, Math.min(MAX_BPM, prev + amount)));
  }, []);

  // Metronome loop effect
  useEffect(() => {
    if (!isPlaying) return;

    const audioContext = getAudioContext();
    const intervalMs = 60000 / bpm;

    // Schedule clicks using a lookahead approach for precise timing
    const scheduler = () => {
      const currentTime = audioContext.currentTime;

      // Schedule notes that need to play
      while (nextNoteTimeRef.current < currentTime + 0.1) {
        playClick();
        nextNoteTimeRef.current += intervalMs / 1000;
      }
    };

    // Run scheduler frequently
    intervalRef.current = window.setInterval(scheduler, 25);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, bpm, playClick, getAudioContext]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  return {
    isPlaying,
    bpm,
    beatsPerMeasure,
    currentBeat,
    start,
    stop,
    toggle,
    setBpm,
    incrementBpm,
    setBeatsPerMeasure,
    MIN_BPM,
    MAX_BPM,
  };
}
