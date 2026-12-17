import React, { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { PlayCircle } from "lucide-react";
import { BrandVideoPlayer } from "@/components/BrandVideoPlayer";
import { DEFAULT_VIDEO_ACCENT } from "@shared/videoPlayerSkin";

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/**
 * Applies the site's Video Player Color to every branded video player by
 * setting the --org-video CSS variable on the page. Render once at the root.
 */
export function SiteVideoColor() {
  const { data } = trpc.videoPlayer.getColor.useQuery(undefined, { staleTime: 5 * 60 * 1000, retry: false });
  const color = data?.color ?? null;
  useEffect(() => {
    const root = document.documentElement;
    if (color) root.style.setProperty("--org-video", color);
    else root.style.removeProperty("--org-video");
  }, [color]);
  return null;
}

/** Admin card: pick the color of the play button and control bar on every video. */
export function VideoPlayerColorPanel() {
  const utils = trpc.useUtils();
  const { data } = trpc.videoPlayer.getColor.useQuery();
  const [draft, setDraft] = useState("");
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (data && !loaded) { setDraft(data.color ?? ""); setLoaded(true); }
  }, [data, loaded]);
  const save = trpc.videoPlayer.setColor.useMutation({
    onSuccess: () => { toast.success("Video player color saved."); utils.videoPlayer.getColor.invalidate(); },
    onError: (err) => toast.error(err.message),
  });
  const valid = !draft.trim() || HEX.test(draft.trim());
  const dirty = loaded && draft.trim() !== (data?.color ?? "");
  const preview = HEX.test(draft.trim()) ? draft.trim() : DEFAULT_VIDEO_ACCENT;
  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-semibold flex items-center gap-2">
          <PlayCircle className="w-4 h-4" style={{ color: preview }} />
          Video Player Color
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-0.5">
          The play button and control bar on every uploaded video on this site. Leave blank for teal.
        </p>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={DEFAULT_VIDEO_ACCENT} className="h-9 w-36 font-mono text-sm" />
          <input type="color" value={preview} onChange={(e) => setDraft(e.target.value)} className="h-9 w-9 rounded-lg border cursor-pointer p-0.5 bg-transparent" title="Pick color" />
          {draft && <Button type="button" variant="ghost" size="sm" onClick={() => setDraft("")}>Reset to teal</Button>}
          <Button type="button" size="sm" disabled={!dirty || !valid || save.isPending} onClick={() => save.mutate({ color: draft.trim() || null })}>
            {save.isPending ? "Saving…" : "Save"}
          </Button>
        </div>
        {!valid && <p className="text-xs text-red-600">Use a hex color like #189aa1.</p>}
        <div className="max-w-md">
          <BrandVideoPlayer accentColor={preview} muted wrapperClassName="w-full rounded-lg overflow-hidden aspect-video" wrapperStyle={{ ["--org-video" as string]: preview } as React.CSSProperties} className="w-full h-full" style={{ background: "linear-gradient(135deg, #1f2937 0%, #374151 50%, #111827 100%)" }} />
        </div>
      </CardContent>
    </Card>
  );
}
