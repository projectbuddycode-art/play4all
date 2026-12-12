"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMediaQuery } from "@/lib/hooks";
import { videoAssets, WIDE_VIDEO_QUERY, type VideoName } from "@/lib/media";
import { Pause, Play } from "@/components/ui/icons";

type Props = {
  name: VideoName;
  /** Above-the-fold: load immediately and prioritise the poster. */
  priority?: boolean;
  /** Text alternative describing the footage (used on the poster image). */
  alt: string;
  /** CSS object-position for the portrait and landscape cuts. */
  positionMobile?: string;
  positionDesktop?: string;
  className?: string;
  /** Classes positioning the play/pause control inside the frame. */
  controlClassName?: string;
};

function prefersStillMedia() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
  return reduce || saveData;
}

export function ResponsiveVideo({
  name,
  priority = false,
  alt,
  positionMobile = "50% 50%",
  positionDesktop = "50% 50%",
  className = "",
  controlClassName = "bottom-4 right-4",
}: Props) {
  const assets = videoAssets(name);
  const isWide = useMediaQuery(WIDE_VIDEO_QUERY);
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [near, setNear] = useState(priority);
  const [inView, setInView] = useState(priority);
  const [playing, setPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [failed, setFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [stillMode, setStillMode] = useState(false);
  // null = follow autoplay rules; boolean = explicit visitor choice.
  const [userWantsPlay, setUserWantsPlay] = useState<boolean | null>(null);

  useEffect(() => setStillMode(prefersStillMedia()), []);

  // Fetch footage only as the visitor approaches; play only while visible.
  useEffect(() => {
    const node = frameRef.current;
    if (!node) return;
    const nearObserver = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          nearObserver.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    const viewObserver = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.1,
    });
    // Observers only report threshold crossings; resizes, rotations and tabs
    // restored from the background can leave a stale first report.
    const measure = () => {
      const r = node.getBoundingClientRect();
      const visible = r.bottom > 0 && r.top < window.innerHeight && r.height > 0;
      setInView(visible);
      if (visible) setNear(true);
    };
    const raf = requestAnimationFrame(measure);
    if (!priority) nearObserver.observe(node);
    viewObserver.observe(node);
    window.addEventListener("resize", measure);
    window.addEventListener("pageshow", measure);
    document.addEventListener("visibilitychange", measure);
    return () => {
      cancelAnimationFrame(raf);
      nearObserver.disconnect();
      viewObserver.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("pageshow", measure);
      document.removeEventListener("visibilitychange", measure);
    };
  }, [priority]);

  const src = failed || isWide === null || !near ? null : isWide ? assets.desktop : assets.mobile;
  const wantsPlay = userWantsPlay ?? !stillMode;
  const shouldPlay = inView && wantsPlay;

  useEffect(() => {
    setHasPlayed(false);
    setPlaying(false);
  }, [src]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !src) return;
    video.muted = true;
    const sync = () => {
      if (shouldPlay && !document.hidden) {
        // Rejection (e.g. iOS Low Power Mode) leaves the poster up with a play button.
        video.play().catch(() => setPlaying(false));
      } else {
        video.pause();
      }
    };
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, [shouldPlay, src]);

  return (
    <div
      ref={frameRef}
      className={`absolute inset-0 overflow-hidden bg-ink-2 ${className}`}
      style={{ "--pos-m": positionMobile, "--pos-d": positionDesktop } as CSSProperties}
    >
      {posterFailed ? (
        <div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_20%,#1c2a44,transparent_60%),linear-gradient(160deg,#101827,#080d17)]"
        />
      ) : (
        <picture>
          <source media={WIDE_VIDEO_QUERY} srcSet={assets.desktopPoster} />
          <img
            src={assets.mobilePoster}
            alt={alt}
            fetchPriority={priority ? "high" : "auto"}
            loading={priority ? "eager" : "lazy"}
            decoding="async"
            onError={() => setPosterFailed(true)}
            className="absolute inset-0 size-full object-cover object-[var(--pos-m)] vwide:object-[var(--pos-d)]"
          />
        </picture>
      )}

      {src && (
        <video
          key={src}
          ref={videoRef}
          src={src}
          muted
          loop
          playsInline
          autoPlay={shouldPlay}
          preload={wantsPlay ? "auto" : "none"}
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden
          tabIndex={-1}
          onPlaying={() => {
            setPlaying(true);
            setHasPlayed(true);
          }}
          onPause={() => setPlaying(false)}
          onError={() => setFailed(true)}
          className={`absolute inset-0 size-full object-cover object-[var(--pos-m)] vwide:object-[var(--pos-d)] transition-opacity duration-1000 ease-out ${
            hasPlayed ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      {src && (
        <button
          type="button"
          onClick={() => setUserWantsPlay(!playing)}
          aria-label={playing ? "Pause video" : "Play video"}
          className={`absolute z-20 grid size-11 place-items-center rounded-full border border-white/20 bg-ink/35 text-white/90 backdrop-blur-md transition-colors hover:border-white/60 hover:bg-ink/70 hover:text-white ${controlClassName}`}
        >
          {playing ? <Pause width={13} height={13} /> : <Play width={13} height={13} />}
        </button>
      )}
    </div>
  );
}
