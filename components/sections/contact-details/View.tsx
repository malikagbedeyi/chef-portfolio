import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { MediaImage } from "@/components/ui/MediaImage";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/motion";
import { SocialIcon, SOCIAL_LABELS } from "@/components/site/SocialIcon";
import { Container, SectionHeading, SectionShell, type SectionProps } from "@/components/sections/shared";
import { getServices, getSite } from "@/lib/data";
import { parseSectionData } from "@/lib/sections";

export async function ContactDetailsView({ section, headingLevel }: SectionProps) {
  const d = parseSectionData("CONTACT_DETAILS", section.data);
  const [site, services] = await Promise.all([getSite(), getServices()]);
  if (!site) return null;
  const wa = site.whatsapp?.replace(/\D/g, "");
  return (
    <SectionShell section={section} className="pb-20 pt-10 md:pb-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <SectionHeading section={section} headingLevel={headingLevel} className="!mb-8" />
            {section.media && (
              <Reveal className="mb-9 hidden sm:block">
                <div className="relative aspect-[16/10] overflow-hidden rounded-theme-lg bg-border">
                  <MediaImage media={section.media} sizes="(max-width: 1024px) 90vw, 40vw" />
                </div>
              </Reveal>
            )}
            <Reveal delay={0.1}>
              <ul className="space-y-5 text-[1.02rem]">
                <li className="flex gap-4">
                  <Mail className="mt-1 size-5 shrink-0 text-accent" aria-hidden />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Email</p>
                    <a href={`mailto:${site.email}`} className="link-underline break-all">{site.email}</a>
                  </div>
                </li>
                {site.phone && (
                  <li className="flex gap-4">
                    <Phone className="mt-1 size-5 shrink-0 text-accent" aria-hidden />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Phone</p>
                      <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`} className="link-underline">{site.phone}</a>
                    </div>
                  </li>
                )}
                {d.showWhatsApp && wa && (
                  <li className="flex gap-4">
                    <MessageCircle className="mt-1 size-5 shrink-0 text-accent" aria-hidden />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">WhatsApp</p>
                      <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="link-underline">Chat with me on WhatsApp</a>
                    </div>
                  </li>
                )}
                {(site.address || site.location) && (
                  <li className="flex gap-4">
                    <MapPin className="mt-1 size-5 shrink-0 text-accent" aria-hidden />
                    <div>
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Where</p>
                      {site.address && <p>{site.address}</p>}
                      {site.location && <p className="text-muted">{site.location}</p>}
                      {d.showMap && site.mapUrl && (
                        <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                          <span className="link-underline">Open in maps</span> <ExternalLink className="size-3.5" aria-hidden />
                        </a>
                      )}
                    </div>
                  </li>
                )}
                {site.responseTimeText && (
                  <li className="flex gap-4">
                    <Clock className="mt-1 size-5 shrink-0 text-accent" aria-hidden />
                    <p className="text-muted">{site.responseTimeText}</p>
                  </li>
                )}
              </ul>
              {site.socials.length > 0 && (
                <ul className="mt-8 flex gap-3">
                  {site.socials.map((s) => (
                    <li key={s.platform + s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={SOCIAL_LABELS[s.platform] ?? s.platform} className="grid size-11 place-items-center rounded-full border border-border-strong/60 transition hover:border-primary hover:bg-primary hover:text-on-primary">
                        <SocialIcon platform={s.platform} className="size-[1.15rem]" />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </Reveal>
          </div>
          <Reveal y={36}>
            <ContactForm services={services.map((s) => ({ slug: s.slug, title: s.title }))} successMessage={d.successMessage} />
          </Reveal>
        </div>
      </Container>
    </SectionShell>
  );
}
