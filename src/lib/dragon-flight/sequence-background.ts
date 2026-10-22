/**
 * sequence-background.ts — Bulletproof Canvas Video Scroll Engine
 *
 * Mounts a fixed full-bleed Canvas element that draws frames from a hidden HTML5 video element.
 * Provides 100% browser-compatible, zero-flicker Apple-style video scroll scrubbing.
 */

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { asset } from "../assets";

gsap.registerPlugin(ScrollTrigger);

export interface SequenceBackgroundHandle {
  destroy(): void;
}

export function mountSequenceBackground(container: HTMLElement): SequenceBackgroundHandle {
  if (typeof window === "undefined" || !container) {
    return { destroy() {} };
  }

  // Clear container
  container.innerHTML = "";
  container.className = "dragon-stage-wrapper fixed inset-0 z-0 overflow-hidden pointer-events-none";

  // 1. Create Canvas Element (visible immediately)
  const canvas = document.createElement("canvas");
  canvas.id = "night-fury-canvas-video";
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    display: "block",
    pointerEvents: "none",
    zIndex: "0"
  });
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return { destroy() {} };

  // 2. Create Scrim Layer for Text Contrast
  const scrim = document.createElement("div");
  scrim.className = "dragon-scrim absolute inset-0 z-[1] pointer-events-none";
  Object.assign(scrim.style, {
    background: "radial-gradient(ellipse at 50% 50%, rgba(5, 5, 6, 0.35) 0%, rgba(5, 5, 6, 0.75) 85%, rgba(5, 5, 6, 0.9) 100%), linear-gradient(180deg, rgba(5, 5, 6, 0.55) 0%, rgba(5, 5, 6, 0.25) 50%, rgba(5, 5, 6, 0.75) 100%)"
  });
  container.appendChild(scrim);

  // 3. Create Hidden Video Element for Video Decoding
  const video = document.createElement("video");
  video.id = "night-fury-scroll-video";
  video.muted = true;
  video.setAttribute("muted", "true");
  video.setAttribute("playsinline", "true");
  video.setAttribute("preload", "auto");
  video.style.display = "none";

  const mp4Src = document.createElement("source");
  mp4Src.src = asset("videos/night-fury-flight.mp4");
  mp4Src.type = "video/mp4";

  const webmSrc = document.createElement("source");
  webmSrc.src = asset("videos/night-fury-flight.webm");
  webmSrc.type = "video/webm";

  video.appendChild(mp4Src);
  video.appendChild(webmSrc);
  container.appendChild(video);

  let targetTime = 0;
  let currentTime = 0;
  let rafId = 0;
  let isVideoReady = false;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(window.innerWidth * dpr);
    canvas.height = Math.ceil(window.innerHeight * dpr);
    render();
  }

  function drawVideoCover() {
    if (!ctx || !video || video.readyState < 2) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const vw = video.videoWidth || 1280;
    const vh = video.videoHeight || 720;

    const videoRatio = vw / vh;
    const canvasRatio = cw / ch;

    let drawW = cw;
    let drawH = ch;

    if (videoRatio > canvasRatio) {
      drawH = cw / videoRatio;
    } else {
      drawW = ch * videoRatio;
    }

    const offsetX = (cw - drawW) / 2;
    const offsetY = (ch - drawH) / 2;

    ctx.drawImage(video, offsetX, offsetY, drawW, drawH);
  }

  function render() {
    if (isVideoReady && video.duration) {
      // Lerp current time for silky smooth video scrubbing
      currentTime += (targetTime - currentTime) * 0.15;
      const safeTime = Math.max(0, Math.min(video.duration - 0.02, currentTime));

      if (Math.abs(video.currentTime - safeTime) > 0.005) {
        video.currentTime = safeTime;
      }

      drawVideoCover();
    }

    rafId = requestAnimationFrame(render);
  }

  const onVideoReady = () => {
    isVideoReady = true;
    video.pause();
    render();
  };

  video.addEventListener("loadeddata", onVideoReady, { once: true });
  video.addEventListener("canplay", onVideoReady, { once: true });

  // ScrollTrigger binding
  const trigger = ScrollTrigger.create({
    trigger: document.documentElement,
    start: "top top",
    end: "bottom bottom",
    onUpdate: (self) => {
      if (video.duration) {
        targetTime = self.progress * video.duration;
      }
    }
  });

  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  // Force load
  video.load();

  return {
    destroy() {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resizeCanvas);
      video.removeEventListener("loadeddata", onVideoReady);
      video.removeEventListener("canplay", onVideoReady);
      trigger.kill();
      container.innerHTML = "";
    }
  };
}
