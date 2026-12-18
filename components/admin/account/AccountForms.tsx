"use client";

import { useWatch } from "react-hook-form";
import { FormProvider } from "react-hook-form";
import { PasswordField } from "@/components/admin/account/PasswordField";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/form";
import { useActionForm } from "@/lib/use-action-form";
import { passwordSchema, profileSchema } from "@/lib/validators/account";
import { changePassword, updateProfile } from "@/server/actions/account";
import type { ReactNode } from "react";

function Card({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="rounded-theme-lg border border-border bg-surface p-5 sm:p-7">
      <h2 className="font-heading text-[1.35rem]">{title}</h2>
      <p className="mb-5 mt-1 text-[0.9rem] text-muted">{description}</p>
      {children}
    </section>
  );
}

function ProfileForm({ name, email }: { name: string; email: string }) {
  const { form, submit, saving } = useActionForm({
    schema: profileSchema,
    defaultValues: { name, email, currentPassword: "" },
    action: updateProfile,
    onSuccess: () => form.reset({ ...form.getValues(), currentPassword: "" }),
  });
  const typedEmail = (useWatch({ control: form.control, name: "email" }) as string | undefined) ?? email;
  const emailChanged = typedEmail.trim().toLowerCase() !== email.toLowerCase();

  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <TextField name="name" label="Your name" help="This is how you are greeted in the dashboard." required maxLength={80} />
        <TextField name="email" type="email" label="Email address" help="You use this to sign in." required maxLength={200} />
        {emailChanged && (
          <PasswordField name="currentPassword" label="Your current password" help="We ask for it to make sure it is really you before changing your email." autoComplete="current-password" />
        )}
        <div>
          <Button type="submit" loading={saving} disabled={!form.formState.isDirty}>Save my details</Button>
        </div>
      </form>
    </FormProvider>
  );
}

function PasswordForm() {
  const { form, submit, saving } = useActionForm({
    schema: passwordSchema,
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
    action: changePassword,
    onSuccess: () => form.reset({ currentPassword: "", newPassword: "", confirmPassword: "" }),
  });
  return (
    <FormProvider {...form}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <PasswordField name="currentPassword" label="Your current password" autoComplete="current-password" />
        <PasswordField name="newPassword" label="New password" help="At least 10 characters. A few words together make a good, easy-to-remember password." autoComplete="new-password" showStrength />
        <PasswordField name="confirmPassword" label="Type the new password again" autoComplete="new-password" />
        <div>
          <Button type="submit" loading={saving}>Change my password</Button>
        </div>
      </form>
    </FormProvider>
  );
}

export function AccountForms({ name, email }: { name: string; email: string }) {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <Card title="Your details" description="Your name and the email address you sign in with.">
        <ProfileForm name={name} email={email} />
      </Card>
      <Card title="Password" description="You will stay signed in after changing it.">
        <PasswordForm />
      </Card>
    </div>
  );
}
