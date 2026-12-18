/** Small helpers shared by the command-line scripts: flags and prompts (the password prompt does not echo). */
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

export function parseFlags(argv: string[]): { values: Record<string, string>; switches: Set<string> } {
  const values: Record<string, string> = {};
  const switches = new Set<string>();
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (!arg.startsWith("--")) continue;
    const [key, inline] = arg.slice(2).split("=", 2) as [string, string | undefined];
    if (inline !== undefined) values[key] = inline;
    else if (argv[i + 1] !== undefined && !argv[i + 1]!.startsWith("--")) values[key] = argv[++i]!;
    else switches.add(key);
  }
  return { values, switches };
}

// When input is piped in (not typed), read every answer from one shared reader so no lines are lost.
let pipedLines: AsyncIterator<string> | null = null;

export async function ask(question: string, fallback?: string): Promise<string> {
  const prompt = fallback ? `${question} [${fallback}]: ` : `${question}: `;
  if (!stdin.isTTY) {
    stdout.write(prompt);
    pipedLines ??= createInterface({ input: stdin })[Symbol.asyncIterator]();
    const next = await pipedLines.next();
    stdout.write("\n");
    return (next.done ? "" : next.value.trim()) || fallback || "";
  }
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    return (await rl.question(prompt)).trim() || fallback || "";
  } finally {
    rl.close();
  }
}

export async function confirm(question: string): Promise<boolean> {
  return /^y(es)?$/i.test(await ask(`${question} (y/N)`));
}

/** Asks for a password without showing it. Falls back to a normal prompt when there is no terminal. */
export async function askHidden(question: string): Promise<string> {
  if (!stdin.isTTY) return ask(question);
  return new Promise((resolve, reject) => {
    stdout.write(`${question}: `);
    let value = "";
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (chunk: string) => {
      for (const ch of chunk) {
        if (ch === "\u0003") {
          cleanup();
          reject(new Error("Cancelled."));
          return;
        }
        if (ch === "\r" || ch === "\n" || ch === "\u0004") {
          cleanup();
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (ch === "\u007f" || ch === "\b") value = value.slice(0, -1);
        else value += ch;
      }
    };
    const cleanup = () => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
    };
    stdin.on("data", onData);
  });
}

export const MIN_PASSWORD_LENGTH = 10;

export function passwordProblem(password: string): string | null {
  return password.length < MIN_PASSWORD_LENGTH ? `The password must be at least ${MIN_PASSWORD_LENGTH} characters long.` : null;
}

export function emailProblem(email: string): string | null {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : `"${email}" doesn't look like an email address.`;
}

export function fail(message: string): never {
  console.error(`\nError: ${message}\n`);
  process.exit(1);
}
