import { PageView } from "@/components/site/PageView";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata("ABOUT", "/about");
}

export default function Page() {
  return <PageView slug="ABOUT" />;
}
