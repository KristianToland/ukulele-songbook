"use client";

import { Star } from "lucide-react";

type DifficultyStarsProps = {
  difficulty: number;
  max?: number;
};

export default function DifficultyStars({ difficulty, max = 5 }: DifficultyStarsProps) {
  return (
    <div className="flex items-center space-x-0.5">
      {Array.from({ length: max }).map((_, index) => (
        <Star
          key={index}
          size={14}
          className={
            index < difficulty
              ? "fill-ochre-500 text-ochre-500"
              : "fill-none text-gray-300 dark:text-gray-600"
          }
        />
      ))}
    </div>
  );
}
