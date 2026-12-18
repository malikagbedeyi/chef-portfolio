"use client";

import { useState } from "react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { MediaField, MediaFormField } from "@/components/ui/MediaField";
import { LinkFormField, SwitchField, TextField, TextareaField } from "@/components/ui/form";
import { Field } from "@/components/ui/Field";
import { AnnouncementPreview } from "@/components/admin/settings/AnnouncementPreview";
import { CharCount } from "@/components/admin/settings/CharCount";
import { GooglePreview, SharePreview } from "@/components/admin/settings/SharePreview";
import { SocialsEditor } from "@/components/admin/settings/SocialsEditor";
import type { MediaView } from "@/lib/media";

export type InitialMedia = { logo: MediaView | null; favicon: MediaView | null; chefPortrait: MediaView | null; ogImage: MediaView | null };

function Group({ children }: { children: React.ReactNode }) {
  return <div className="flex max-w-2xl flex-col gap-5">{children}</div>;
}

export function IdentityPanel({ media }: { media: InitialMedia }) {
  return (
    <Group>
      <TextField name="siteName" label="Website name" help="Shown in the browser tab. Also used as the logo if you don't set logo text." required maxLength={80} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="chefName" label="Your name" help="The name visitors will see." required maxLength={80} />
        <TextField name="chefTitle" label="Job title" help="For example “Private Chef & Culinary Director”." required maxLength={120} />
      </div>
      <TextField name="tagline" label="Tagline" help="One short sentence that sums up what you do." required maxLength={200} />
      <TextareaField name="shortBio" label="Short bio" help="Two or three sentences about you. It appears in a few places on the website." rows={5} required maxLength={1200} />
      <TextField name="logoText" label="Logo text" help="The words shown as your logo at the top of the website. Leave empty to use the website name." maxLength={60} />
      <MediaFormField name="logoId" initial={media.logo} label="Logo image (optional)" help="If you add a logo image it replaces the logo text. A wide image with a transparent background works best." shape="wide" />
      <MediaFormField name="faviconId" initial={media.favicon} label="Browser icon" help="The tiny picture in the browser tab. Use a square image, at least 256 × 256 pixels." shape="square" />
      <MediaFormField name="chefPortraitId" initial={media.chefPortrait} label="Your portrait" help="A tall photo of you, used on the Home and About pages." shape="portrait" />
    </Group>
  );
}

export function ContactPanel() {
  return (
    <Group>
      <TextField name="email" label="Email address" help="Enquiries from your website are sent here, and visitors can write to you on this address." type="email" required maxLength={200} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="phone" label="Phone number" help="Shown as written, so add the country code if you like." type="tel" maxLength={40} />
        <TextField
          name="whatsapp"
          label="WhatsApp number"
          help="Digits with the country code, like 2348012345678. You can paste it with spaces or a +, we tidy it up when you save."
          type="tel"
          maxLength={40}
        />
      </div>
      <TextField name="location" label="Where you work" help="A short line such as “Lagos · London · Available worldwide”." maxLength={160} />
      <TextareaField name="address" label="Address" help="Only if you want visitors to see one. Leave empty otherwise." rows={3} maxLength={300} />
      <TextField name="mapUrl" label="Map link" help="Optional. Paste the share link from Google Maps." placeholder="https://maps.google.com/…" maxLength={500} />
      <TextField name="responseTimeText" label="Reply time message" help="A friendly promise shown near your contact form." placeholder="Every enquiry receives a personal reply within 24 hours." maxLength={200} />
    </Group>
  );
}

export function SocialPanel() {
  return (
    <Group>
      <SocialsEditor />
    </Group>
  );
}

export function SeoPanel({ initialOg }: { initialOg: MediaView | null }) {
  const [og, setOg] = useState<MediaView | null>(initialOg);
  const { control, formState } = useFormContext();
  const [title, description] = useWatch({ name: ["seoTitle", "seoDescription"] }) as [string, string];
  const ogError = (formState.errors.ogImageId as { message?: string } | undefined)?.message;
  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_28rem]">
      <div className="flex max-w-2xl flex-col gap-5">
        <TextField name="seoTitle" label="Title in search results" help="What Google shows as the blue title. Around 60 characters or fewer reads best." hint={<CharCount name="seoTitle" ideal={60} />} required maxLength={120} />
        <TextareaField name="seoDescription" label="Description" help="One or two sentences under the title. Around 160 characters or fewer." hint={<CharCount name="seoDescription" ideal={160} />} rows={3} required maxLength={300} />
        <Controller
          control={control}
          name="ogImageId"
          render={({ field }) => (
            <MediaField
              label="Share image"
              help="The picture shown when someone shares your website on WhatsApp, Facebook and similar. 1200 × 630 pixels works best."
              value={og}
              error={ogError}
              shape="wide"
              onChange={(m) => {
                setOg(m);
                field.onChange(m?.id ?? null);
              }}
            />
          )}
        />
      </div>
      <div className="flex flex-col gap-6">
        <Field label="How it looks when shared" help="A link to your website pasted into a chat or a post.">
          <SharePreview title={title} description={description} image={og} />
        </Field>
        <Field label="How it looks on Google" help="Your website in a search result.">
          <GooglePreview title={title} description={description} />
        </Field>
      </div>
    </div>
  );
}

export function AnnouncementPanel() {
  const [enabled, text, link] = useWatch({ name: ["announcementEnabled", "announcementText", "announcementLink"] }) as [boolean, string, string];
  return (
    <Group>
      <SwitchField name="announcementEnabled" label="Show the announcement bar" help="A thin bar across the very top of every page. Good for news, offers or holiday dates." />
      <TextField name="announcementText" label="Message" help="Keep it short, for example “Now booking autumn dinners.”" maxLength={200} />
      <LinkFormField name="announcementLink" label="Where the message links to" help="Optional. Visitors who tap the message go here." />
      <Field label="Preview" help="The bar uses your main colour.">
        <AnnouncementPreview enabled={enabled} text={text ?? ""} hasLink={!!link} />
      </Field>
    </Group>
  );
}

export function FooterPanel() {
  const [name, siteName, footerText] = useWatch({ name: ["copyrightName", "siteName", "footerText"] }) as [string, string, string];
  const year = new Date().getFullYear();
  return (
    <Group>
      <TextareaField name="footerText" label="Footer text" help="A short line at the bottom of every page, such as a thank-you or a service area." rows={3} maxLength={500} />
      <TextField name="copyrightName" label="Name in the copyright line" help="The year is added for you and changes by itself every January, so you never need to update it." maxLength={80} />
      <Field label="Preview">
        <div className="rounded-theme border border-border bg-surface px-4 py-4 text-sm">
          {footerText?.trim() && <p className="mb-2 whitespace-pre-line text-text-soft">{footerText}</p>}
          <p className="text-muted">© {year} {name?.trim() || siteName?.trim() || "Your name"}</p>
        </div>
      </Field>
    </Group>
  );
}
