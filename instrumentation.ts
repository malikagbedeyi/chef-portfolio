export async function register() {
  if (process.env.NODE_ENV === "production" && (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 16)) {
    throw new Error("AUTH_SECRET is required in production (at least 16 characters). Generate one with: openssl rand -base64 32");
  }
}
