import { PageView } from "@/components/site/PageView";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata() {
  return pageMetadata("MENUS", "/menus");
}

export default function Page() {
  return <PageView slug="MENUS" />;
}
