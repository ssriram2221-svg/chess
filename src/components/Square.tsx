import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SquareProps {
  key?: string;
  children?: React.ReactNode;
  isDark: boolean;
  isHighlighted?: boolean;
  isSelected?: boolean;
  isLastMove?: boolean;
  isValidMove?: boolean;
  onClick?: () => void;
  coordinate: string;
}

export function Square({
  children,
  isDark,
  isHighlighted,
  isSelected,
  isLastMove,
  isValidMove,
  onClick,
  coordinate,
}: SquareProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "relative w-full aspect-square flex items-center justify-center transition-colors duration-200 cursor-pointer",
        isDark ? "bg-[#779556]" : "bg-[#ebecd0]",
        isSelected && "bg-[#f6f669]",
        isLastMove && "bg-[#f6f669]/80",
        isHighlighted && "ring-4 ring-inset ring-primary/40"
      )}
    >
      {/* Coordinate labels */}
      {coordinate[1] === '1' && (
        <span className={cn(
          "absolute bottom-0.5 right-0.5 text-[10px] font-bold select-none",
          isDark ? "text-[#ebecd0]" : "text-[#779556]"
        )}>
          {coordinate[0]}
        </span>
      )}
      {coordinate[0] === 'a' && (
        <span className={cn(
          "absolute top-0.5 left-0.5 text-[10px] font-bold select-none",
          isDark ? "text-[#ebecd0]" : "text-[#779556]"
        )}>
          {coordinate[1]}
        </span>
      )}

      {/* Valid move indicator */}
      {isValidMove && !children && (
        <div className="w-4 h-4 rounded-full bg-black/10" />
      )}
      {isValidMove && children && (
        <div className="absolute inset-0 border-4 border-black/10 rounded-full m-1" />
      )}

      {children}
    </div>
  );
}
