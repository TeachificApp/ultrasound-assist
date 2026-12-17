import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { normalizeVideoPlayerColor } from "./videoPlayerRouter";
import { isStockVideoAccent, mountVideoSkin, videoSkinInlineScript } from "../shared/videoPlayerSkin";

describe("branded video player skin (ultrasound-app player)", () => {
  it("follows the site's video color, teal when none is set", () => {
    expect(videoSkinInlineScript()).toContain("--tvp-accent:var(--org-video,#00b4b4)");
  });

  it("inline script is standalone JavaScript", () => {
    const script = videoSkinInlineScript("#11b8b8");
    expect(() => new Function(script)).not.toThrow();
    expect(mountVideoSkin.toString()).not.toMatch(/DEFAULT_VIDEO_ACCENT|import\(|require\(/);
  });

  it("treats empty and stock teal as 'use the site color'", () => {
    expect(isStockVideoAccent(null)).toBe(true);
    expect(isStockVideoAccent("#00B4B4")).toBe(true);
    expect(isStockVideoAccent("#123456")).toBe(false);
  });
});

describe("site video player color", () => {
  it("accepts hex colors and blank, rejects anything else", () => {
    expect(normalizeVideoPlayerColor("#AABBCC")).toBe("#aabbcc");
    expect(normalizeVideoPlayerColor("  ")).toBeNull();
    expect(normalizeVideoPlayerColor(null)).toBeNull();
    expect(normalizeVideoPlayerColor("red")).toBeUndefined();
  });
});

describe("videos use the branded player", () => {
  const files: string[] = [
    "client/src/components/MediaDropzone.tsx",
    "client/src/pages/AbdominalScanCoach.tsx",
    "client/src/pages/AdminCaseManagement.tsx",
    "client/src/pages/AortaScanCoach.tsx",
    "client/src/pages/ArterialScanCoach.tsx",
    "client/src/pages/BreastScanCoach.tsx",
    "client/src/pages/CarotidScanCoach.tsx",
    "client/src/pages/CaseDetail.tsx",
    "client/src/pages/CoursePlayer.tsx",
    "client/src/pages/DailyChallenge.tsx",
    "client/src/pages/MSKScanCoach.tsx",
    "client/src/pages/OB1ScanCoach.tsx",
    "client/src/pages/OB23ScanCoach.tsx",
    "client/src/pages/PelvicGynScanCoach.tsx",
    "client/src/pages/QuickFire.tsx",
    "client/src/pages/QuickFireAdmin.tsx",
    "client/src/pages/ScanCoachEditor.tsx",
    "client/src/pages/ScrotumScanCoach.tsx",
    "client/src/pages/SonoQuizCreator.tsx",
    "client/src/pages/TCDScanCoach.tsx",
    "client/src/pages/ThyroidScanCoach.tsx",
    "client/src/pages/VenousScanCoach.tsx",
  ];
  it.each(files)("%s has no plain <video controls>", (file) => {
    const src = readFileSync(file, "utf8");
    const plain = src.match(/<video\b[^>]*>/gs) ?? [];
    expect(plain.filter((tag) => /\bcontrols\b/.test(tag) && !/controls=\{false\}/.test(tag))).toEqual([]);
  });
});
