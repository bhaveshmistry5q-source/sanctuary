"use client";

import { useRef, useState, useEffect } from "react";

export default function VideoPlayer({ src }: { src: string }) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onTime = () => setCurrent(video.currentTime);
    const onMeta = () => setDuration(video.duration);
    const onEnd = () => {
      setPlaying(false);
      setCurrent(0);
    };

    video.addEventListener("timeupdate", onTime);
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("ended", onEnd);

    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("ended", onEnd);
    };
  }, []);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (playing) {
      video.pause();
      setPlaying(false);
    } else {
      video.play();
      setPlaying(true);
    }
  };

  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    if (!video || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    video.currentTime = pct * duration;
  };

  const fmt = (s: number) => {
    if (!isFinite(s)) return "0:00";
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const progress = duration ? (current / duration) * 100 : 0;

  return (
    <div className="group/video relative h-full w-full overflow-hidden">
      <video
        ref={videoRef}
        src={src}
        playsInline
        className="h-full w-full object-cover"
        onClick={toggle}
      />

      {/* Play overlay when paused */}
      {!playing && (
        <button
          type="button"
          onClick={toggle}
          aria-label="Play"
          className="absolute inset-0 flex items-center justify-center bg-[#1F1812]/40 backdrop-blur-[2px] transition-opacity duration-300"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[#D9A441] bg-[#1F1812]/80 text-[#D9A441] shadow-lg">
            <span className="ml-1 text-lg">▶</span>
          </span>
        </button>
      )}

      {/* Bottom controls (visible on hover while playing) */}
      {playing && (
        <div className="absolute bottom-0 left-0 right-0 flex flex-col gap-2 bg-gradient-to-t from-[#1F1812] to-transparent px-4 pb-3 pt-8 opacity-0 transition-opacity duration-300 group-hover/video:opacity-100">
          {/* Progress bar */}
          <div
            onClick={seek}
            className="h-1 w-full cursor-pointer rounded-full bg-[#4A3A2A]"
          >
            <div
              className="h-full rounded-full bg-[#D9A441]"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Time + Pause */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={toggle}
              className="text-[#D9A441] transition-colors hover:text-[#F2E4C9]"
              aria-label="Pause"
            >
              <span className="text-sm">❚❚</span>
            </button>

            <span className="font-mono-retro text-[9px] tracking-widest text-[#A89678]">
              {fmt(current)} / {fmt(duration)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}