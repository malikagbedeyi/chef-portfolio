"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { objectPosition, videoSources, type MediaView } from "@/lib/media";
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
export function Video({ media, className, autoPlay = true, loop = true, controls = false, toggle = false, priority = false }: Props) {
  // Above-the-fold video (the hero): fetch its still frame straight away, at high priority.
  if (priority && media.posterUrl) preload(media.posterUrl, { as: "image", fetchPriority: "high" });
  const sources = videoSources(media);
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
    // Phones only autoplay a video that is muted when play() is called. React does not write the
    // `muted` attribute into the page's HTML, so set it here explicitly before playing.
    if (!v.dataset.soundOn) {
      v.defaultMuted = true;
      v.muted = true;
      v.setAttribute("muted", "");
    }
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

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = muted;
    if (muted) delete v.dataset.soundOn;
    else v.dataset.soundOn = "1";
  }, [muted]);

  return (
    <>
      <video
        ref={ref}
        className={cn("absolute inset-0 size-full object-cover", className)}
        style={{ objectPosition: objectPosition(media) }}
        key={media.url}
        poster={media.posterUrl ?? undefined}
        muted={muted}
        loop={loop}
        playsInline
        preload={priority ? "auto" : "metadata"}
        autoPlay={shouldPlay}
        controls={controls}
        aria-label={media.alt || undefined}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      >
        {sources.map((s) => (
          <source key={s.src} src={s.src} media={s.media} />
        ))}
      </video>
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
