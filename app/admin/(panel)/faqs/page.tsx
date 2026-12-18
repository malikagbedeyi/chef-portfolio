import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/PageHeader";
import { FaqManager } from "@/components/admin/FaqManager";

export const metadata: Metadata = { title: "FAQs" };

export default async function FaqsPage() {
  const faqs = await prisma.faq.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader title="FAQs" description="Questions guests often ask. They show up on your Experiences and Contact pages as an easy open-and-close list." />
      <FaqManager items={faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer, isVisible: f.isVisible }))} />
    </>
  );
}
