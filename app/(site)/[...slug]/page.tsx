import { notFound } from "next/navigation";

/** Any address that doesn't exist shows the friendly "not found" page inside the site layout. */
export default function CatchAll() {
  notFound();
}
