"use client";

import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

export default function PanelError({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      title="Something went wrong on this screen"
      text="Your website has not been changed. Please try again. If it keeps happening, reload the page."
      action={<Button onClick={reset}>Try again</Button>}
    />
  );
}
