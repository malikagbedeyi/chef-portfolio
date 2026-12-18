"use client";

import { useState } from "react";
import { Check, Copy, Eye, EyeOff, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { FormField } from "@/components/ui/form";
import { Input } from "@/components/ui/Input";
import { cn } from "@/lib/cn";
import { MIN_PASSWORD_LENGTH } from "@/lib/validators/account";

type Strength = { level: 0 | 1 | 2 | 3; text: string };

/** A gentle hint, not a rule: only the length is enforced. */
export function passwordStrength(password: string): Strength {
  if (!password) return { level: 0, text: "" };
  if (password.length < MIN_PASSWORD_LENGTH) return { level: 1, text: `A little short. Use at least ${MIN_PASSWORD_LENGTH} characters.` };
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(password)).length;
  if (password.length >= 14 || (password.length >= 12 && kinds >= 3)) return { level: 3, text: "Strong password." };
  return { level: 2, text: "Good. A few more characters, or a number or symbol, would make it stronger." };
}

const BAR_TONE = ["bg-border", "bg-red-500", "bg-amber-500", "bg-emerald-600"] as const;

/** Easy to read, hard to confuse: no 0/O or 1/l/I. */
export function generatePassword(length = 14): string {
  const alphabet = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

type Props = {
  name: string;
  label: string;
  help?: string;
  autoComplete?: string;
  showStrength?: boolean;
  /** Adds "Create one for me" and "Copy" buttons (for choosing a password for someone else) */
  withGenerator?: boolean;
};

/** Password box with a "show password" toggle, an optional strength hint and an optional generator. */
export function PasswordField({ name, label, help, autoComplete, showStrength, withGenerator }: Props) {
  const [visible, setVisible] = useState(false);
  const [copied, setCopied] = useState(false);

  return (
    <FormField name={name} label={label} help={help} required>
      {({ field, id, invalid }) => {
        const value = (field.value as string | undefined) ?? "";
        const strength = passwordStrength(value);
        return (
          <div className="flex flex-col gap-2">
            <div className="relative">
              <Input
                id={id}
                type={visible ? "text" : "password"}
                autoComplete={autoComplete}
                aria-invalid={invalid || undefined}
                className="pr-12"
                {...field}
                value={value}
                onChange={(e) => field.onChange(e.target.value)}
              />
              <button
                type="button"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Hide password" : "Show password"}
                aria-pressed={visible}
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full p-2 text-muted transition hover:bg-border/60 hover:text-text"
              >
                {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            {withGenerator && (
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    field.onChange(generatePassword());
                    setVisible(true);
                    setCopied(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-strong/50 px-3 py-1.5 text-[0.82rem] font-semibold text-text-soft transition hover:border-primary hover:text-primary"
                >
                  <Wand2 className="size-3.5" /> Create one for me
                </button>
                <button
                  type="button"
                  disabled={!value}
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(value);
                      setCopied(true);
                      toast.success("Password copied.");
                    } catch {
                      toast.error("Couldn't copy it. Please select the password and copy it by hand.");
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border-strong/50 px-3 py-1.5 text-[0.82rem] font-semibold text-text-soft transition hover:border-primary hover:text-primary disabled:opacity-45"
                >
                  {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
                </button>
              </div>
            )}
            {showStrength && value && (
              <div aria-live="polite" className="flex items-center gap-3">
                <div className="flex flex-1 gap-1" aria-hidden>
                  {[1, 2, 3].map((i) => (
                    <span key={i} className={cn("h-1.5 flex-1 rounded-full", strength.level >= i ? BAR_TONE[strength.level] : "bg-border")} />
                  ))}
                </div>
                <span className="text-[0.78rem] text-muted">{strength.text}</span>
              </div>
            )}
          </div>
        );
      }}
    </FormField>
  );
}
