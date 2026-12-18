"use client";

import { ChoiceField, PercentField, ToggleField } from "@/components/admin/pages/data-controls";

export function HeroFields() {
  return (
    <>
      <PercentField name="overlayOpacity" label="Darkness over the picture" help="A darker layer makes white text easier to read. 0% shows your picture or video as it is." max={0.8} />
      <ChoiceField name="textAlign" label="Where the text sits" options={[{ value: "left", label: "Left" }, { value: "center", label: "Centre" }]} />
      <ChoiceField
        name="height"
        label="How tall the banner is"
        help="Tall fills the whole screen. Short is a slim banner."
        options={[{ value: "full", label: "Tall" }, { value: "medium", label: "Medium" }, { value: "small", label: "Short" }]}
      />
      <ToggleField name="showScrollHint" label="Show a small “scroll down” arrow" help="A gentle hint at the bottom that there is more below." />
    </>
  );
}
