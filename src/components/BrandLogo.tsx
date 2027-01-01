import React from "react";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg" | "hero";
  compact?: boolean;
}

/**
 * Original KALPANAFLIX curved wordmark SVG styled with the classic
 * cinema-red arched wordmark silhouette (distinct original branding).
 */
export function BrandLogo({
  className = "",
  size = "md",
  compact = false,
}: BrandLogoProps) {
  if (compact) {
    return (
      <svg
        viewBox="0 0 36 48"
        className={className || "h-7 w-5"}
        aria-label="KALPANAFLIX"
        role="img"
      >
        <defs>
          <linearGradient id="sanaSGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FF1F2D" />
            <stop offset="100%" stopColor="#B20710" />
          </linearGradient>
        </defs>
        <path
          d="M27.5 6H12.5C8.5 6 5.5 9.2 5.5 13.2C5.5 17.5 8.8 19.6 15.8 21.8C22 23.8 24 25.4 24 28.5C24 31.3 21.8 33.4 18.2 33.4H6.5V42H19C26.5 42 32 37.5 32 29.8C32 23.6 28.2 20.6 20.6 18.2C15 16.4 13.5 15.1 13.5 13C13.5 11.4 14.8 10.3 17.2 10.3H27.5V6Z"
          fill="url(#sanaSGrad)"
        />
      </svg>
    );
  }

  const heightMap = {
    sm: "h-6",
    md: "h-8",
    lg: "h-10",
    hero: "h-12 md:h-14",
  };

  return (
    <svg
      viewBox="0 0 340 58"
      className={`${heightMap[size]} w-auto select-none ${className}`}
      aria-label="KALPANAFLIX"
      role="img"
    >
      <defs>
        <path id="kalpanaArc" d="M 6,48 Q 170,34 334,48" />
        <linearGradient id="kalpanaWordGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FF1A25" />
          <stop offset="55%" stopColor="#E50914" />
          <stop offset="100%" stopColor="#B80710" />
        </linearGradient>
      </defs>
      <text
        x="170"
        y="43"
        textAnchor="middle"
        fill="url(#kalpanaWordGrad)"
        fontFamily="var(--font-inter), Impact, 'Arial Narrow', 'Helvetica Neue', sans-serif"
        fontWeight="900"
        fontSize="41"
        letterSpacing="2"
        style={{
          filter: "drop-shadow(0 2px 10px rgba(0,0,0,0.65))",
        }}
      >
        KALPANAFLIX
      </text>
      <path
        d="M 8,49 Q 134,42 260,49"
        stroke="none"
        fill="rgba(0,0,0,0.0)"
      />
    </svg>
  );
}
