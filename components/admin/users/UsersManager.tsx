"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FormProvider } from "react-hook-form";
import { Crown, PenLine, Plus, Trash2 } from "lucide-react";
import { PasswordField, generatePassword } from "@/components/admin/account/PasswordField";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Dialog } from "@/components/ui/Dialog";
import { SelectField, TextField } from "@/components/ui/form";
import { Menu } from "@/components/ui/Menu";
import { notify, useActionForm } from "@/lib/use-action-form";
import { ADMIN_ROLES, ROLE_HELP, ROLE_LABEL, createUserSchema, type AdminRoleValue } from "@/lib/validators/user";
import { createAdminUser, removeAdminUser, setAdminRole } from "@/server/actions/users";

export type UserRow = { id: string; name: string; email: string; role: AdminRoleValue; lastSignIn: string };

const ROLE_OPTIONS = ADMIN_ROLES.map((r) => ({ value: r, label: ROLE_LABEL[r], description: ROLE_HELP[r] }));

function AddUserForm({ formId, onSaving, onDone }: { formId: string; onSaving: (s: boolean) => void; onDone: () => void }) {
  const [firstPassword] = useState(() => generatePassword());
  const { form, submit } = useActionForm({
    schema: createUserSchema,
    defaultValues: { name: "", email: "", role: "EDITOR", password: firstPassword },
    action: async (values) => {
      onSaving(true);
      try {
        return await createAdminUser(values);
      } finally {
        onSaving(false);
      }
    },
    onSuccess: onDone,
  });
  return (
    <FormProvider {...form}>
      <form id={formId} onSubmit={submit} noValidate className="flex flex-col gap-5">
        <TextField name="name" label="Their name" help="How they will be greeted in the dashboard." required maxLength={80} />
        <TextField name="email" type="email" label="Their email address" help="They will use this to sign in." required maxLength={200} />
        <SelectField name="role" label="What can they do?" help="You can change this later." options={ROLE_OPTIONS} />
        <PasswordField
          name="password"
          label="First password"
          help="Give them this password. They can change it themselves under Account. Copy it now, because it won't be shown again."
          autoComplete="new-password"
          showStrength
          withGenerator
        />
      </form>
    </FormProvider>
  );
}

export function UsersManager({ users, meId }: { users: UserRow[]; meId: string }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState<UserRow | null>(null);
  const formId = "add-admin-user";

  async function changeRole(user: UserRow, role: AdminRoleValue) {
    const res = notify(await setAdminRole({ id: user.id, role }));
    if (res.ok) router.refresh();
  }

  async function remove() {
    if (!removing) return;
    const res = notify(await removeAdminUser({ id: removing.id }));
    if (res.ok) {
      setRemoving(null);
      router.refresh();
    }
  }

  return (
    <div>
      <div className="mb-5 flex justify-end">
        <Button onClick={() => setAdding(true)}>
          <Plus className="size-4" /> Add a person
        </Button>
      </div>

      <ul className="flex flex-col gap-2.5">
        {users.map((u) => {
          const isMe = u.id === meId;
          return (
            <li key={u.id} className="flex items-center gap-3 rounded-theme border border-border bg-surface p-3.5 sm:p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft font-heading text-lg text-primary" aria-hidden>
                {u.name.trim().charAt(0).toUpperCase() || "?"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="truncate font-semibold">{u.name}</span>
                  <Badge tone={u.role === "OWNER" ? "primary" : "neutral"}>{ROLE_LABEL[u.role]}</Badge>
                  {isMe && <Badge tone="blue">You</Badge>}
                </p>
                <p className="truncate text-[0.86rem] text-muted">{u.email}</p>
                <p className="text-[0.8rem] text-muted">Last signed in: {u.lastSignIn}</p>
              </div>
              {!isMe && (
                <Menu
                  label={`More actions for ${u.name}`}
                  items={[
                    u.role === "EDITOR"
                      ? { label: "Make an owner", icon: <Crown className="size-4" />, onSelect: () => void changeRole(u, "OWNER") }
                      : { label: "Make an editor", icon: <PenLine className="size-4" />, onSelect: () => void changeRole(u, "EDITOR") },
                    { label: "Remove", icon: <Trash2 className="size-4" />, danger: true, onSelect: () => setRemoving(u) },
                  ]}
                />
              )}
            </li>
          );
        })}
      </ul>

      <Dialog
        open={adding}
        onClose={() => setAdding(false)}
        title="Add a person"
        description="They will be able to sign in to this dashboard."
        footer={
          <>
            <Button variant="secondary" onClick={() => setAdding(false)}>Cancel</Button>
            <Button type="submit" form={formId} loading={saving}>Add this person</Button>
          </>
        }
      >
        {adding && (
          <AddUserForm
            formId={formId}
            onSaving={setSaving}
            onDone={() => {
              setAdding(false);
              router.refresh();
            }}
          />
        )}
      </Dialog>

      <ConfirmDialog
        open={!!removing}
        onClose={() => setRemoving(null)}
        onConfirm={remove}
        title={`Remove ${removing?.name ?? "this person"}?`}
        message={`${removing?.name ?? "They"} will no longer be able to sign in. Anything they changed on your website stays as it is. This can't be undone, but you can add them again later.`}
        confirmLabel="Yes, remove them"
        cancelLabel="No, keep them"
      />
    </div>
  );
}
