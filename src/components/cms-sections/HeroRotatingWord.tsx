"use client";

import React, { useEffect, useState } from "react";

export function HeroRotatingWord({ words }: { words: string[] }) {
  const safeWords = words.length > 0 ? words : ["Dream Home"];
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    if (safeWords.length <= 1) return;
    const t = setInterval(() => {
      setIdx((i) => (i + 1) % safeWords.length);
    }, 2600);
    return () => clearInterval(t);
  }, [safeWords.length]);

  return <span className="hl-rotating-word">{safeWords[idx]}</span>;
}
