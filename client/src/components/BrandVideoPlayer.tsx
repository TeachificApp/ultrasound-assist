import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { isStockVideoAccent, mountVideoSkin } from "@shared/videoPlayerSkin";

export type BrandVideoPlayerProps = React.VideoHTMLAttributes<HTMLVideoElement> & {
  /**
   * Control bar / play button color. Leave empty (or the stock teal) to follow
   * the site's Video Player Color, then teal.
   */
  accentColor?: string | null;
  /** Classes for the wrapper that holds the video and its controls. */
  wrapperClassName?: string;
  wrapperStyle?: React.CSSProperties;
};

/** The accent to hand the skin: undefined lets the site color (--org-video) apply. */
export function skinAccent(color: string | null | undefined): string | undefined {
  return isStockVideoAccent(color) ? undefined : (color as string).trim();
}

/**
 * Learner-facing video player with the branded skin (big play button + colored
 * control bar), the same player ultrasound-app uses. Accepts the same props as
 * <video>, and forwards its ref to the underlying <video> so existing tracking
 * handlers keep working.
 *
 * When `controls={false}` (background / decorative loops) it renders a plain
 * <video> with no skin.
 */
export const BrandVideoPlayer = forwardRef<HTMLVideoElement, BrandVideoPlayerProps>(function BrandVideoPlayer(
  { accentColor, wrapperClassName, wrapperStyle, controls = true, className, ...videoProps },
  ref,
) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  useImperativeHandle(ref, () => videoRef.current as HTMLVideoElement);

  const accent = skinAccent(accentColor);

  useEffect(() => {
    if (!controls || !wrapperRef.current || !videoRef.current) return;
    return mountVideoSkin(wrapperRef.current, videoRef.current, accent);
  }, [controls, accent]);

  if (!controls) {
    return <video ref={videoRef} className={className} {...videoProps} />;
  }

  const wrapperClasses = wrapperClassName ?? "w-full";
  const positioned = /(^|\s)(absolute|fixed|relative|sticky)(\s|$)/.test(wrapperClasses);
  return (
    <div
      ref={wrapperRef}
      className={`${positioned ? "" : "relative "}${wrapperClasses}`}
      style={wrapperStyle}
    >
      {/* Native controls until the skin mounts (server render, no JavaScript). */}
      <video ref={videoRef} className={className} playsInline controls {...videoProps} />
    </div>
  );
});

/**
 * Skins every `<video controls>` inside authored HTML (lesson text, rich text
 * blocks). Each video gets its own wrapper so the controls sit on the video.
 * Re-run whenever the HTML changes by passing it in `deps`.
 */
export function useVideoSkinIn(
  containerRef: React.RefObject<HTMLElement | null>,
  deps: React.DependencyList,
  accentColor?: string | null,
) {
  const accent = skinAccent(accentColor);
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;
    const cleanups: Array<() => void> = [];
    root.querySelectorAll<HTMLVideoElement>("video[controls]").forEach((video) => {
      const parent = video.parentElement;
      if (!parent || parent.classList.contains("tvp")) return;
      const wrapper = document.createElement("div");
      wrapper.className = "tvp-html";
      wrapper.style.position = "relative";
      wrapper.style.maxWidth = "100%";
      const width = video.getAttribute("width");
      if (width) wrapper.style.width = /^\d+$/.test(width) ? `${width}px` : width;
      parent.insertBefore(wrapper, video);
      wrapper.appendChild(video);
      video.style.width = "100%";
      video.style.height = "auto";
      const unmount = mountVideoSkin(wrapper, video, accent);
      cleanups.push(() => {
        unmount();
        if (wrapper.parentNode) {
          wrapper.parentNode.insertBefore(video, wrapper);
          wrapper.parentNode.removeChild(wrapper);
        }
        video.controls = true;
      });
    });
    return () => cleanups.forEach((fn) => fn());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, accent]);
}

export default BrandVideoPlayer;

/**
 * A <div> of authored HTML whose `<video controls>` elements get the branded
 * player. Drop-in for `<div dangerouslySetInnerHTML={{ __html }} />`.
 */
export function SkinnedHtml({ html, accentColor, ...rest }: Omit<React.HTMLAttributes<HTMLDivElement>, "dangerouslySetInnerHTML"> & { html: string; accentColor?: string | null }) {
  const ref = useRef<HTMLDivElement>(null);
  useVideoSkinIn(ref, [html], accentColor);
  return <div ref={ref} {...rest} dangerouslySetInnerHTML={{ __html: html }} />;
}
