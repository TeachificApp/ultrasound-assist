/**
 * Branded video player skin (Thinkific-style), the same player ultrasound-app
 * uses: a large translucent play button over the poster frame, and a
 * full-width control bar with play/pause, time, scrubber, volume, captions
 * (when the video has a caption track), playback speed and fullscreen.
 *
 * Color: an explicit `accent` wins. Without one the skin follows the site's
 * Video Player Color (the --org-video CSS variable set by SiteVideoColor),
 * then teal.
 *
 * `mountVideoSkin` is plain DOM code with no imports or outside references, so
 * it can also be inlined as a script (`videoSkinInlineScript`). Keep it
 * self-contained (no helpers, no module constants) for that reason.
 */

export const DEFAULT_VIDEO_ACCENT = "#00b4b4";

/** True when a color is missing or is the stock teal, so the site's color should apply. */
export function isStockVideoAccent(color: string | null | undefined): boolean {
  const c = (color || "").trim().toLowerCase();
  return !c || c === DEFAULT_VIDEO_ACCENT;
}

export function mountVideoSkin(wrapper: HTMLElement, video: HTMLVideoElement, accent?: string): () => void {
  var doc = wrapper.ownerDocument || document;
  var STYLE_ID = "tvp-skin-css";
  if (!doc.getElementById(STYLE_ID)) {
    var style = doc.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".tvp{--tvp-accent:var(--org-video,#00b4b4);overflow:hidden;background:#000;user-select:none;-webkit-user-select:none;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;}",
      ".tvp>video{display:block;cursor:pointer;}",
      ".tvp.tvp-fs{width:100%!important;height:100%!important;max-width:none!important;border-radius:0!important;}",
      ".tvp.tvp-fs>video{width:100%!important;height:100%!important;max-height:none!important;object-fit:contain!important;}",
      ".tvp-big{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:clamp(64px,11%,164px);aspect-ratio:163/104;border:0;padding:0;margin:0;cursor:pointer;background:transparent;z-index:2;display:flex;align-items:center;justify-content:center;transition:opacity .2s,transform .2s;min-width:0;min-height:0;}",
      ".tvp-big::before{content:'';position:absolute;inset:0;background:var(--tvp-accent);opacity:.72;transition:opacity .15s;}",
      ".tvp-big:hover::before,.tvp-big:focus-visible::before{opacity:1;}",
      ".tvp-big:focus-visible{outline:2px solid #fff;outline-offset:2px;}",
      ".tvp-big svg{position:relative;width:34%;height:auto;fill:#fff;margin-left:4%;}",
      ".tvp.tvp-started .tvp-big{opacity:0;pointer-events:none;}",
      ".tvp.tvp-started.tvp-ended .tvp-big{opacity:1;pointer-events:auto;}",
      ".tvp-bar{position:absolute;left:0;right:0;bottom:0;height:44px;display:flex;align-items:center;gap:2px;padding:0 6px;color:#fff;z-index:3;transition:opacity .25s,transform .25s;font-size:15px;}",
      ".tvp-bar::before{content:'';position:absolute;inset:0;background:var(--tvp-accent);opacity:.88;z-index:-1;}",
      ".tvp.tvp-idle.tvp-playing .tvp-bar{opacity:0;transform:translateY(100%);pointer-events:none;}",
      ".tvp.tvp-idle.tvp-playing{cursor:none;}",
      ".tvp-btn{position:relative;flex:none;width:38px;height:44px;border:0;margin:0;padding:0;background:transparent;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:4px;min-width:0;min-height:0;}",
      ".tvp-btn:hover{background:rgba(0,0,0,.12);}",
      ".tvp-btn:focus-visible{outline:2px solid #fff;outline-offset:-4px;}",
      ".tvp-btn svg{width:22px;height:22px;fill:currentColor;}",
      ".tvp-time{flex:none;font-variant-numeric:tabular-nums;font-weight:500;padding:0 8px 0 4px;letter-spacing:.2px;}",
      ".tvp-track{position:relative;flex:1;height:44px;cursor:pointer;display:flex;align-items:center;margin:0 10px;touch-action:none;}",
      ".tvp-rail{position:relative;width:100%;height:3px;background:rgba(255,255,255,.35);border-radius:2px;transition:height .15s;}",
      ".tvp-track:hover .tvp-rail{height:5px;}",
      ".tvp-buf,.tvp-fill{position:absolute;left:0;top:0;bottom:0;border-radius:2px;}",
      ".tvp-buf{background:rgba(255,255,255,.45);}",
      ".tvp-fill{background:#fff;}",
      ".tvp-thumb{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.08);}",
      ".tvp-tip{position:absolute;bottom:36px;transform:translateX(-50%);background:rgba(0,0,0,.8);color:#fff;font-size:12px;padding:3px 6px;border-radius:3px;pointer-events:none;opacity:0;transition:opacity .1s;white-space:nowrap;}",
      ".tvp-track:hover .tvp-tip{opacity:1;}",
      ".tvp-vol{display:flex;align-items:center;}",
      ".tvp-volr{width:0;overflow:hidden;transition:width .2s;display:flex;align-items:center;height:44px;}",
      ".tvp-vol:hover .tvp-volr,.tvp-vol:focus-within .tvp-volr{width:76px;}",
      ".tvp-volr input{width:64px;margin:0 6px;accent-color:#fff;cursor:pointer;}",
      ".tvp-cc{width:auto;padding:0 8px;font-size:12px;font-weight:800;letter-spacing:.3px;border-bottom:2px solid transparent;border-radius:0;display:none;}",
      ".tvp.tvp-has-cc .tvp-cc{display:flex;}",
      ".tvp-cc[aria-pressed=false]{opacity:.6;}",
      ".tvp-cc[aria-pressed=true]{border-bottom-color:#fff;}",
      ".tvp-menu{position:absolute;right:44px;bottom:48px;background:rgba(0,0,0,.85);border-radius:6px;padding:6px 0;min-width:120px;display:none;z-index:4;}",
      ".tvp-menu.tvp-open{display:block;}",
      ".tvp-menu-h{font-size:11px;text-transform:uppercase;letter-spacing:.6px;color:rgba(255,255,255,.6);padding:4px 14px 6px;}",
      ".tvp-menu button{display:block;width:100%;text-align:left;border:0;background:transparent;color:#fff;font:inherit;font-size:14px;padding:6px 14px;cursor:pointer;min-height:0;min-width:0;}",
      ".tvp-menu button:hover,.tvp-menu button:focus-visible{background:var(--tvp-accent);outline:none;}",
      ".tvp-menu button[aria-checked=true]{font-weight:700;}",
      ".tvp-menu button[aria-checked=true]::after{content:' \\2713';}",
      ".tvp-spin{position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px 0 0 -21px;border:3px solid rgba(255,255,255,.3);border-top-color:#fff;border-radius:50%;animation:tvp-spin .8s linear infinite;display:none;z-index:1;pointer-events:none;}",
      ".tvp.tvp-wait.tvp-started .tvp-spin{display:block;}",
      "@keyframes tvp-spin{to{transform:rotate(360deg);}}",
      "@media (max-width:480px){.tvp-bar{height:38px;font-size:13px;}.tvp-btn{width:32px;height:38px;}.tvp-btn svg{width:19px;height:19px;}.tvp-track{height:38px;margin:0 6px;}.tvp-vol .tvp-volr{display:none;}.tvp-hide-sm{display:none;}}",
    ].join("\n");
    (doc.head || doc.documentElement).appendChild(style);
  }

  var ICONS: Record<string, string> = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a.8.8 0 0 0 1.2.7l12-7.5a.8.8 0 0 0 0-1.4l-12-7.5A.8.8 0 0 0 7 4.5z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
    vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5v5h4l5 4.5v-14L7 9.5H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.5v5h4l5 4.5v-14L7 9.5H3z"/><path d="M16 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 0 0-1.7-1L15 3.3h-4l-.4 2.6a7.4 7.4 0 0 0-1.7 1l-2.5-1-2 3.5L6.6 11a7.5 7.5 0 0 0 0 2l-2.1 1.6 2 3.5 2.5-1a7.4 7.4 0 0 0 1.7 1l.4 2.6h4l.4-2.6a7.4 7.4 0 0 0 1.7-1l2.5 1 2-3.5L19.4 13zM12 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7z"/></svg>',
    fs: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fsx: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  };

  function el(tag: string, cls?: string, html?: string): HTMLElement {
    var n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }
  function btn(cls: string, label: string, icon: string): HTMLButtonElement {
    var b = el("button", cls, ICONS[icon]) as HTMLButtonElement;
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.title = label;
    return b;
  }
  function fmt(t: number): string {
    if (!isFinite(t) || t < 0) t = 0;
    var s = Math.floor(t % 60), m = Math.floor(t / 60) % 60, h = Math.floor(t / 3600);
    var ss = (s < 10 ? "0" : "") + s;
    return h > 0 ? h + ":" + (m < 10 ? "0" : "") + m + ":" + ss : m + ":" + ss;
  }

  wrapper.classList.add("tvp");
  if (accent) wrapper.style.setProperty("--tvp-accent", accent);
  if (!wrapper.hasAttribute("tabindex")) wrapper.tabIndex = 0;
  video.controls = false;
  video.removeAttribute("controls");
  video.setAttribute("playsinline", "");

  var big = btn("tvp-big", "Play video", "play");
  var spin = el("div", "tvp-spin");
  var bar = el("div", "tvp-bar");
  var playBtn = btn("tvp-btn", "Play", "play");
  var time = el("div", "tvp-time");
  var track = el("div", "tvp-track");
  track.setAttribute("role", "slider");
  track.setAttribute("aria-label", "Seek");
  track.tabIndex = 0;
  var rail = el("div", "tvp-rail");
  var buf = el("div", "tvp-buf");
  var fill = el("div", "tvp-fill");
  var thumb = el("div", "tvp-thumb");
  var tip = el("div", "tvp-tip");
  rail.appendChild(buf);
  rail.appendChild(fill);
  rail.appendChild(thumb);
  track.appendChild(rail);
  track.appendChild(tip);
  var vol = el("div", "tvp-vol");
  var muteBtn = btn("tvp-btn", "Mute", "vol");
  var volr = el("div", "tvp-volr");
  var volIn = doc.createElement("input");
  volIn.type = "range";
  volIn.min = "0";
  volIn.max = "1";
  volIn.step = "0.05";
  volIn.setAttribute("aria-label", "Volume");
  volr.appendChild(volIn);
  vol.appendChild(muteBtn);
  vol.appendChild(volr);
  var ccBtn = el("button", "tvp-btn tvp-cc", "CC") as HTMLButtonElement;
  ccBtn.type = "button";
  ccBtn.setAttribute("aria-label", "Captions");
  ccBtn.title = "Captions";
  ccBtn.setAttribute("aria-pressed", "true");
  var gearBtn = btn("tvp-btn tvp-hide-sm", "Playback speed", "gear");
  gearBtn.setAttribute("aria-haspopup", "menu");
  var fsBtn = btn("tvp-btn", "Full screen", "fs");
  var menu = el("div", "tvp-menu");
  menu.setAttribute("role", "menu");
  menu.appendChild(el("div", "tvp-menu-h", "Speed"));
  var speeds = [1, 1.5, 2, 3];
  // The learner's chosen speed is remembered on their device, so the next
  // video plays at the same speed. (Self-contained: this function is also
  // inlined as a script on server-rendered pages.)
  var SPEED_KEY = "site.playbackSpeed";
  function savedSpeed(): number {
    try {
      var n = Number(window.localStorage.getItem(SPEED_KEY));
      return speeds.indexOf(n) >= 0 ? n : 1;
    } catch (_e) { return 1; }
  }
  function applySpeed(s: number) {
    video.defaultPlaybackRate = s;
    video.playbackRate = s;
  }
  var speedBtns: HTMLButtonElement[] = [];
  speeds.forEach(function (s) {
    var b = el("button", "", s === 1 ? "1\u00d7 (default)" : s + "\u00d7") as HTMLButtonElement;
    b.type = "button";
    b.setAttribute("role", "menuitemradio");
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      applySpeed(s);
      try { window.localStorage.setItem(SPEED_KEY, String(s)); } catch (_e) { /* private mode */ }
      menu.classList.remove("tvp-open");
    });
    speedBtns.push(b);
    menu.appendChild(b);
  });
  bar.appendChild(playBtn);
  bar.appendChild(time);
  bar.appendChild(track);
  bar.appendChild(vol);
  bar.appendChild(ccBtn);
  bar.appendChild(gearBtn);
  bar.appendChild(fsBtn);
  wrapper.appendChild(spin);
  wrapper.appendChild(big);
  wrapper.appendChild(bar);
  wrapper.appendChild(menu);

  var added: HTMLElement[] = [spin, big, bar, menu];
  var cleanups: Array<() => void> = [];
  function on(target: EventTarget, type: string, fn: (e: any) => void, opts?: any) {
    target.addEventListener(type, fn, opts);
    cleanups.push(function () { target.removeEventListener(type, fn, opts); });
  }

  function toggle() {
    if (video.paused || video.ended) {
      var p = video.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    } else {
      video.pause();
    }
  }
  function seekBy(d: number) {
    if (!isFinite(video.duration)) return;
    video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + d));
  }
  function isFs(): boolean {
    var d = doc as any;
    return (d.fullscreenElement || d.webkitFullscreenElement) === wrapper;
  }
  function toggleFs() {
    var d = doc as any, w = wrapper as any, v = video as any;
    if (isFs()) {
      (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    } else if (w.requestFullscreen) {
      w.requestFullscreen().catch(function () {});
    } else if (w.webkitRequestFullscreen) {
      w.webkitRequestFullscreen();
    } else if (v.webkitEnterFullscreen) {
      v.webkitEnterFullscreen(); // iPhone: native fullscreen only
    }
  }

  function render() {
    var playing = !video.paused && !video.ended;
    wrapper.classList.toggle("tvp-playing", playing);
    wrapper.classList.toggle("tvp-ended", video.ended);
    if (playing || video.currentTime > 0) wrapper.classList.add("tvp-started");
    playBtn.innerHTML = playing ? ICONS.pause : ICONS.play;
    playBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
    playBtn.title = playing ? "Pause" : "Play";
    var dur = video.duration;
    var started = wrapper.classList.contains("tvp-started");
    time.textContent = started ? fmt(video.currentTime) : fmt(dur);
    var pct = isFinite(dur) && dur > 0 ? (video.currentTime / dur) * 100 : 0;
    fill.style.width = pct + "%";
    thumb.style.left = pct + "%";
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", String(Math.floor(isFinite(dur) ? dur : 0)));
    track.setAttribute("aria-valuenow", String(Math.floor(video.currentTime)));
    track.setAttribute("aria-valuetext", fmt(video.currentTime) + " of " + fmt(dur));
    var b = 0;
    try { if (video.buffered.length) b = video.buffered.end(video.buffered.length - 1); } catch (e) {}
    buf.style.width = (isFinite(dur) && dur > 0 ? Math.min(100, (b / dur) * 100) : 0) + "%";
    var muted = video.muted || video.volume === 0;
    muteBtn.innerHTML = muted ? ICONS.mute : ICONS.vol;
    muteBtn.setAttribute("aria-label", muted ? "Unmute" : "Mute");
    muteBtn.title = muted ? "Unmute" : "Mute";
    volIn.value = String(video.muted ? 0 : video.volume);
    speedBtns.forEach(function (sb, i) { sb.setAttribute("aria-checked", String(speeds[i] === video.playbackRate)); });
    var fs = isFs();
    wrapper.classList.toggle("tvp-fs", fs);
    fsBtn.innerHTML = fs ? ICONS.fsx : ICONS.fs;
    fsBtn.setAttribute("aria-label", fs ? "Exit full screen" : "Full screen");
    fsBtn.title = fs ? "Exit full screen" : "Full screen";
  }

  var idleTimer: any = null;
  function wake() {
    wrapper.classList.remove("tvp-idle");
    if (idleTimer) clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      if (!menu.classList.contains("tvp-open")) wrapper.classList.add("tvp-idle");
    }, 2500);
  }

  // Scrubbing
  var dragging = false;
  function pctFromEvent(e: PointerEvent): number {
    var r = rail.getBoundingClientRect();
    return r.width > 0 ? Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) : 0;
  }
  function seekToEvent(e: PointerEvent) {
    if (isFinite(video.duration)) video.currentTime = pctFromEvent(e) * video.duration;
  }
  on(track, "pointerdown", function (e: PointerEvent) {
    dragging = true;
    try { track.setPointerCapture(e.pointerId); } catch (err) {}
    seekToEvent(e);
  });
  on(track, "pointermove", function (e: PointerEvent) {
    var p = pctFromEvent(e);
    tip.style.left = p * 100 + "%";
    tip.textContent = fmt(p * (video.duration || 0));
    if (dragging) seekToEvent(e);
  });
  on(track, "pointerup", function () { dragging = false; });
  on(track, "pointercancel", function () { dragging = false; });
  on(track, "keydown", function (e: KeyboardEvent) {
    if (e.key === "ArrowRight") { seekBy(5); e.preventDefault(); e.stopPropagation(); }
    else if (e.key === "ArrowLeft") { seekBy(-5); e.preventDefault(); e.stopPropagation(); }
  });

  on(big, "click", function (e: Event) { e.stopPropagation(); toggle(); });
  on(playBtn, "click", function (e: Event) { e.stopPropagation(); toggle(); });
  on(video, "click", function () { toggle(); });
  on(video, "dblclick", function () { toggleFs(); });
  on(muteBtn, "click", function (e: Event) {
    e.stopPropagation();
    if (video.muted || video.volume === 0) {
      video.muted = false;
      if (video.volume === 0) video.volume = 1;
    } else {
      video.muted = true;
    }
  });
  on(volIn, "input", function () {
    var v = parseFloat(volIn.value);
    video.volume = v;
    video.muted = v === 0;
  });
  // Captions: the CC button appears once a <track> on the video loads.
  // Captions start on; the button turns them off and on again.
  var captionsOn = true;
  function syncCaptions() {
    var tracks = video.textTracks;
    var loaded = false;
    var trackEls = video.querySelectorAll("track");
    for (var ti = 0; ti < trackEls.length; ti++) {
      if ((trackEls[ti] as HTMLTrackElement).readyState === 2) loaded = true;
    }
    wrapper.classList.toggle("tvp-has-cc", loaded);
    for (var tj = 0; tracks && tj < tracks.length; tj++) {
      tracks[tj].mode = loaded && captionsOn && tj === 0 ? "showing" : "hidden";
    }
    ccBtn.setAttribute("aria-pressed", String(captionsOn));
    ccBtn.setAttribute("aria-label", captionsOn ? "Turn captions off" : "Turn captions on");
    ccBtn.title = captionsOn ? "Turn captions off" : "Turn captions on";
  }
  on(ccBtn, "click", function (e: Event) { e.stopPropagation(); captionsOn = !captionsOn; syncCaptions(); });
  on(video, "load", syncCaptions, true);
  on(video, "error", syncCaptions, true);
  on(video, "loadedmetadata", syncCaptions);
  on(gearBtn, "click", function (e: Event) { e.stopPropagation(); menu.classList.toggle("tvp-open"); wake(); });
  on(fsBtn, "click", function (e: Event) { e.stopPropagation(); toggleFs(); });
  on(bar, "click", function (e: Event) { e.stopPropagation(); });
  on(doc, "click", function (e: Event) {
    if (!menu.contains(e.target as Node) && e.target !== gearBtn) menu.classList.remove("tvp-open");
  });
  on(doc, "fullscreenchange", render);
  on(doc, "webkitfullscreenchange", render);
  on(wrapper, "pointermove", wake);
  on(wrapper, "pointerdown", wake);
  on(wrapper, "focusin", wake);
  on(wrapper, "pointerleave", function () {
    if (!video.paused) wrapper.classList.add("tvp-idle");
  });
  on(wrapper, "keydown", function (e: KeyboardEvent) {
    var t = e.target as HTMLElement;
    if (t && (t.tagName === "INPUT" || (t.tagName === "BUTTON" && (e.key === " " || e.key === "Enter")))) return;
    var k = e.key;
    if (k === " " || k === "k" || k === "K") toggle();
    else if (k === "ArrowRight") seekBy(5);
    else if (k === "ArrowLeft") seekBy(-5);
    else if (k === "m" || k === "M") video.muted = !video.muted;
    else if (k === "f" || k === "F") toggleFs();
    else return;
    e.preventDefault();
    wake();
  });
  ["play", "pause", "ended", "timeupdate", "durationchange", "loadedmetadata", "progress", "volumechange", "ratechange", "seeked"].forEach(function (t) {
    on(video, t, render);
  });
  on(video, "waiting", function () { wrapper.classList.add("tvp-wait"); });
  ["playing", "canplay", "pause", "seeked"].forEach(function (t) {
    on(video, t, function () { wrapper.classList.remove("tvp-wait"); });
  });
  on(video, "play", wake);
  on(video, "pause", function () { wrapper.classList.remove("tvp-idle"); });
  // A new source resets the rate: keep the remembered speed.
  var startSpeed = savedSpeed();
  if (startSpeed !== 1) {
    applySpeed(startSpeed);
    on(video, "loadedmetadata", function () { if (video.playbackRate === 1) applySpeed(savedSpeed()); });
  }

  render();
  syncCaptions();

  return function unmount() {
    cleanups.forEach(function (fn) { fn(); });
    if (idleTimer) clearTimeout(idleTimer);
    added.forEach(function (n) { if (n.parentNode === wrapper) wrapper.removeChild(n); });
    wrapper.classList.remove("tvp", "tvp-has-cc", "tvp-playing", "tvp-ended", "tvp-started", "tvp-idle", "tvp-wait", "tvp-fs");
    wrapper.style.removeProperty("--tvp-accent");
  };
}

/** Inline <script> body that skins every `video[data-tvp]` on a server-rendered page. */
export function videoSkinInlineScript(accent: string = DEFAULT_VIDEO_ACCENT): string {
  return (
    // __name shim: tsx/esbuild keepNames may wrap inner functions in __name(...).
    "(function(){var __name=function(f){return f;};var mount=" + mountVideoSkin.toString() + ";" +
    "var vids=document.querySelectorAll('video[data-tvp]');" +
    "for(var i=0;i<vids.length;i++){var v=vids[i];if(v.parentElement)mount(v.parentElement,v," + JSON.stringify(accent) + ");}" +
    "})();"
  );
}
