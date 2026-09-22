"use client";

interface XpProgressBarProps {
  value?: number;
  max?: number;
}

export default function XpProgressBar({ value, max = 100 }: XpProgressBarProps) {
  if (value === undefined) {
    return <progress data-xp-native="progress" />;
  }

  return <progress value={value} max={max} data-xp-native="progress" />;
}
