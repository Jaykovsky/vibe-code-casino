import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

/**
 * better-auth handles the session cookie + CSRF dance for us. The casino
 * logs in by username, so the `username` client plugin is enabled to match
 * the server config — it adds `signIn.username(...)`.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
  plugins: [usernameClient()],
});

export const { useSession, signOut } = authClient;

/**
 * better-auth's email/password provider still requires an email internally.
 * Since the product only ever collects a username, we synthesize a stable,
 * non-routable placeholder email from it at sign-up time.
 */
export function syntheticEmail(username: string) {
  return `${username.toLowerCase()}@players.local`;
}

export async function registerPlayer(params: {
  username: string;
  password: string;
  birthDate?: string;
}) {
  const { data, error } = await authClient.signUp.email({
    email: syntheticEmail(params.username),
    password: params.password,
    name: params.username,
    username: params.username,
    // @ts-expect-error -- additionalFields typing isn't inferred on the client
    birthDate: params.birthDate,
  });
  if (error) throw new Error(error.message || "No se pudo crear la cuenta.");
  return data;
}

export async function loginPlayer(params: { username: string; password: string }) {
  const { data, error } = await authClient.signIn.username({
    username: params.username,
    password: params.password,
  });
  if (error) throw new Error(error.message || "Usuario o contraseña incorrectos.");
  return data;
}
