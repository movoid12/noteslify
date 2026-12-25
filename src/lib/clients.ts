import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient();

export const { signIn, signOut, useSession, getSession } = authClient;

export type Session = typeof authClient.$Infer.Session;

export const signInWithProvider = (provider: 'google' | 'github') =>
  // biome-ignore lint/style/useNamingConvention: Better Auth API option name
  signIn.social({ provider, callbackURL: '/' });
