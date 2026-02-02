"use client";

import { YouTubeProvider, AutoscrollProvider, MetronomeProvider } from "@/lib/YouTubeContext";
import { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <YouTubeProvider>
      <AutoscrollProvider>
        <MetronomeProvider>{children}</MetronomeProvider>
      </AutoscrollProvider>
    </YouTubeProvider>
  );
}
