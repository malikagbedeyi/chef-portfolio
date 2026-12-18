"use client";

import { ToggleField } from "@/components/admin/pages/data-controls";

export function VideoFeatureFields() {
  return (
    <>
      <ToggleField name="autoplay" label="Play automatically" help="The video starts by itself, silently, when visitors reach it." />
      <ToggleField name="showControls" label="Show play, pause and sound buttons" help="Lets visitors control the video themselves." />
    </>
  );
}
