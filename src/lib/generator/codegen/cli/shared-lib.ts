import type { GenerationConfig } from "../../types";
import {
  layoutPlaceholderFiles,
  resolveLayoutPaths,
} from "../layout-paths";

/** Shared lib layer for React Native CLI (paths under src/). */
export function buildCliSharedLibFiles(
  config: GenerationConfig
): Record<string, string> {
  const out: Record<string, string> = {};
  const paths = resolveLayoutPaths(config);

  out[".env.example"] =
    "# Copy to .env locally\nAPI_URL=https://api.example.com\n";

  if (config.features.styling !== "nativewind") {
    out[paths.constantsTheme] = `export const palette = {
  background: '#0b0f14',
  foreground: '#e8eef5',
  muted: '#9aa4b2',
  accent: '#3b82f6',
  border: '#1e293b',
} as const;
`;
  }

  if (config.features.i18n) {
    out["src/lib/i18n/locales/en.json"] = JSON.stringify(
      {
        hello: "Hello",
        home_title: "NativeForge starter",
        tasks_title: "Tasks",
        login: "Sign in",
      },
      null,
      2
    );
    out["src/lib/i18n/index.ts"] = `import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as RNLocalize from 'react-native-localize';

import en from './locales/en.json';

void i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  lng: RNLocalize.getLocales()[0]?.languageCode ?? 'en',
  fallbackLng: 'en',
  resources: { en: { translation: en } },
  interpolation: { escapeValue: false },
});

export default i18n;
`;
  }

  if (config.features.axios) {
    out["src/lib/api/client.ts"] = `import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.API_URL ?? 'https://httpbin.org',
  timeout: 12_000,
});
`;
  }

  if (config.features.tanstackQuery) {
    const importClient = config.features.axios
      ? `import { apiClient } from './client';`
      : "";
    const fetcher = config.features.axios
      ? `return (await apiClient.get('/get')).data;`
      : `const res = await fetch('https://httpbin.org/get');
  if (!res.ok) throw new Error('Request failed');
  return res.json();`;

    out["src/lib/api/ping.ts"] = `${importClient}

export async function fetchPing() {
  ${fetcher}
}

export const demoQueryKey = ['ping'] as const;
`;
  }

  if (config.features.mmkv) {
    out["src/lib/storage/mmkv.ts"] = `import { MMKV } from 'react-native-mmkv';

export const kv = new MMKV({ id: 'nativeforge-demo' });

export const storageKeys = {
  authToken: 'authToken',
} as const;
`;
  }

  if (config.template === "auth") {
    const persist = config.features.mmkv;
    out[paths.sessionModule] = `import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
${persist ? `import { kv, storageKeys } from '@/lib/storage/mmkv';` : ""}

type SessionCtx = {
  token: string | null;
  signIn: (token: string) => void;
  signOut: () => void;
};

const Ctx = createContext<SessionCtx | undefined>(undefined);

const initialToken = ${persist ? `(kv.getString(storageKeys.authToken) ?? null)` : `null`};

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(initialToken);

  const signIn = useCallback((t: string) => {
    setToken(t);
    ${persist ? `kv.set(storageKeys.authToken, t);` : ""}
  }, []);

  const signOut = useCallback(() => {
    setToken(null);
    ${persist ? `kv.delete(storageKeys.authToken);` : ""}
  }, []);

  const value = useMemo(
    () => ({ token, signIn, signOut }),
    [token, signIn, signOut]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSession must be used within SessionProvider');
  return v;
}
`;
  }

  if (config.template === "todo" && config.features.stateZustand) {
    out[paths.tasksStore] = `import { create } from 'zustand';

export type TaskItem = { id: string; title: string; done: boolean };

type State = {
  items: TaskItem[];
  add: (title: string) => void;
  toggle: (id: string) => void;
};

const makeId = () => \`\${Date.now()}-\${Math.random().toString(16).slice(2)}\`;

export const useTodoStore = create<State>((set) => ({
  items: [],
  add: (title) =>
    set((s) => ({
      items: [...s.items, { id: makeId(), title, done: false }],
    })),
  toggle: (id) =>
    set((s) => ({
      items: s.items.map((it) =>
        it.id === id ? { ...it, done: !it.done } : it
      ),
    })),
}));
`;
  }

  if (config.features.rhfAndZod && config.features.styling !== "nativewind") {
    out[paths.sharedProfileForm] = `import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { palette } from '@/constants/theme';

const schema = z.object({ name: z.string().min(2, 'Too short') });
type FormValues = z.infer<typeof schema>;

export function ProfileForm() {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  });

  return (
    <View style={styles.box}>
      <Controller
        control={form.control}
        name="name"
        render={({ field }) => (
          <TextInput
            value={field.value}
            onChangeText={field.onChange}
            placeholder="Name"
            placeholderTextColor={palette.muted}
            style={styles.input}
          />
        )}
      />
      <Pressable style={styles.button} onPress={form.handleSubmit(() => {})}>
        <Text style={styles.buttonText}>Save</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 8 },
  input: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 8,
    padding: 12,
    color: palette.foreground,
  },
  button: {
    backgroundColor: palette.accent,
    padding: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  buttonText: { color: '#fff', fontWeight: '700' },
});
`;
  }

  Object.assign(out, layoutPlaceholderFiles(config));

  return out;
}
