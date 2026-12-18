import Link from "next/link";
import { EmptyState } from "@/components/ui/EmptyState";

export default function AdminNotFound() {
  return (
    <EmptyState
      title="We couldn't find that page"
      text="The link may be old, or the item was deleted."
      action={<Link href="/admin" className="btn btn-primary">Back to Overview</Link>}
    />
  );
}
