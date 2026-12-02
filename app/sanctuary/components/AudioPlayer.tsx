"use client";

import { useRef, useState, useEffect } from "react";

export default function AudioPlayer({ src }: { src: string }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => setCurrent(audio.currentTime);
    const onMeta = () => setDuration(audio.duration);
    const onEnd = () => {
      setPlaying(false);
      setCurrent(0);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onMeta);
    audio.addEventListener("ended", onEnd);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onMeta);
      audio.removeEventListener("ended", onEnd);
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play();
      setPlaying(true);
    }
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    audio.currentTime = pct * duration;
  };

  const fmt = (s: number) => {
    if (!isFinite(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const progress = duration ? (current / duration) * 100 : 0;

  return (
    <div className="flex w-full flex-col items-center gap-4">
      {/* Icon */}
      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#D9A441]/30 bg-[#D9A441]/5">
        <span className="text-3xl">🎧</span>
      </div>

      {/* Play button */}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause" : "Play"}
        className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D9A441] bg-[#D9A441]/10 text-[#D9A441] transition-all duration-300 hover:bg-[#D9A441] hover:text-[#1F1812]"
      >
        {playing ? (
          <span className="text-base">❚❚</span>
        ) : (
          <span className="ml-0.5 text-base">▶</span>
        )}
      </button>

      {/* Progress bar */}
      <div
        onClick={seek}
        className="h-1 w-full cursor-pointer rounded-full bg-[#4A3A2A]"
      >
        <div
          className="h-full rounded-full bg-[#D9A441] transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Time */}
      <div className="font-mono-retro flex w-full justify-between text-[9px] tracking-widest text-[#A89678]">
        <span>{fmt(current)}</span>
        <span>{fmt(duration)}</span>
      </div>

      <audio ref={audioRef} src={src} preload="metadata" />
    </div>
  );
}