import { PageView } from "@/components/site/PageView";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata("EXPERIENCES", "/experiences");
}

export default function Page() {
  return <PageView slug="EXPERIENCES" />;
}
