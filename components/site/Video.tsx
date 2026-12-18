"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { objectPosition, type MediaView } from "@/lib/media";
import { useMotionAllowed } from "@/components/site/motion";
import { cn } from "@/lib/cn";

type Props = {
  media: MediaView;
  className?: string;
  autoPlay?: boolean;
  loop?: boolean;
  /** Show the browser's own controls (play, volume, full screen) */
  controls?: boolean;
  /** Show a small play/pause button over the video */
  toggle?: boolean;
  priority?: boolean;
};

/**
 * Background / feature video. Plays silently on a loop with the poster shown first,
 * and pauses when it scrolls off-screen (and when motion is turned off).
 */
export function Video({ media, className, autoPlay = true, loop = true, controls = false, toggle = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const motionAllowed = useMotionAllowed();
  const shouldPlay = autoPlay && motionAllowed;
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const visible = useRef(true);
  const userPaused = useRef(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        visible.current = !!entry?.isIntersecting;
        if (visible.current && shouldPlay && !userPaused.current) void v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [shouldPlay]);

  return (
    <>
      <video
        ref={ref}
        className={cn("absolute inset-0 size-full object-cover", className)}
        style={{ objectPosition: objectPosition(media) }}
        src={media.url}
        poster={media.posterUrl ?? undefined}
        muted={muted}
        loop={loop}
        playsInline
        preload="metadata"
        autoPlay={shouldPlay}
        controls={controls}
        aria-label={media.alt || undefined}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      {toggle && !controls && (
        <div className="absolute bottom-5 right-5 z-10 flex gap-2">
          <button
            type="button"
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            onClick={() => setMuted((m) => !m)}
            className="grid size-11 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65"
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
          <button
            type="button"
            aria-label={playing ? "Pause video" : "Play video"}
            onClick={() => {
              const v = ref.current;
              if (!v) return;
              if (v.paused) {
                userPaused.current = false;
                void v.play();
              } else {
                userPaused.current = true;
                v.pause();
              }
            }}
            className="grid size-11 place-items-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/65"
          >
            {playing ? <Pause className="size-5" /> : <Play className="size-5 fill-current" />}
          </button>
        </div>
      )}
    </>
  );
}
