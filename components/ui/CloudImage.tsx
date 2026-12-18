"use client";

import Image, { type ImageProps } from "next/image";
import { cloudinaryLoader } from "@/lib/image-loader";

/** next/image with the Cloudinary loader (a function can't be passed from a server component, hence this tiny wrapper). */
export function CloudImage(props: Omit<ImageProps, "loader">) {
  // eslint-disable-next-line jsx-a11y/alt-text -- alt comes through props
  return <Image {...props} loader={cloudinaryLoader} />;
}
