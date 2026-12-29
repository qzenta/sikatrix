"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";

interface Props {
  /** File name in public/motion, without the extension. */
  name: string;
  /** Says what the clip shows, for people who cannot see it. */
  alt: string;
  /** Used in the button label, e.g. "Pause moving picture of bank lines". */
  about: string;
  sizes: string;
  className?: string;
}

/*
 * A short silent clip made in Remotion (source in motion/).
 *
 * The server sends only a still, which is also the clip's first frame. The video
 * file is not requested until the still is a quarter in view, and it stops when
 * it leaves the screen. With reduced motion, or without JS, the still is all
 * there is. The 16:9 box is fixed, so nothing on the page moves around it.
 */
export default function MotionClip({ name, alt, about, sizes, className = "" }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const stoppedByVisitor = useRef(false);
  const [wanted, setWanted] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box || typeof IntersectionObserver === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let inView = false;

    const update = () => {
      if (reduced.matches) {
        setWanted(false);
        setPlaying(false);
      } else if (inView) {
        setWanted(true);
        if (!stoppedByVisitor.current) videoRef.current?.play().catch(() => {});
      } else {
        videoRef.current?.pause();
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        update();
      },
      { threshold: 0.25 }
    );
    observer.observe(box);
    reduced.addEventListener("change", update);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", update);
    };
  }, []);

  // Runs once the video element exists. If the phone refuses to autoplay
  // (iPhone low power mode), the still stays and the button offers Play.
  useEffect(() => {
    if (wanted) videoRef.current?.play().catch(() => {});
  }, [wanted]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    stoppedByVisitor.current = !video.paused;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  };

  const Icon = playing ? Pause : Play;

  return (
    <div ref={boxRef} className={`relative aspect-video overflow-hidden rounded-2xl bg-neutral-100 ${className}`}>
      <Image src={`/motion/${name}.webp`} alt={alt} fill sizes={sizes} className="object-cover" />
      {wanted && (
        <>
          <video
            ref={videoRef}
            src={`/motion/${name}.mp4`}
            muted
            loop
            playsInline
            disablePictureInPicture
            aria-hidden="true"
            tabIndex={-1}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={toggle}
            aria-label={`${playing ? "Pause" : "Play"} moving picture of ${about}`}
            className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full border border-neutral-300 bg-white/90 text-neutral-600 hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <Icon size={14} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
