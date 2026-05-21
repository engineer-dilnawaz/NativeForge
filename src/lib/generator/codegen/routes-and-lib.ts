import type { GenerationConfig } from "../types";
import {
  layoutPlaceholderFiles,
  resolveLayoutPaths,
} from "./layout-paths";

function sessionImportLine(config: GenerationConfig): string {
  return `import { useSession } from '${resolveLayoutPaths(config).sessionImport}';`;
}

function tasksStoreImportLine(config: GenerationConfig): string {
  return `import { useTodoStore } from '${resolveLayoutPaths(config).tasksStoreImport}';`;
}

function profileFormImportLine(config: GenerationConfig): string {
  return `import { ProfileForm } from '${resolveLayoutPaths(config).profileFormImport}';`;
}

/**
 * All generated text files except `app/_layout.tsx` (built in root-layout.ts).
 */
export function buildProjectSourceFiles(
  config: GenerationConfig
): Record<string, string> {
  const out: Record<string, string> = {};

  Object.assign(out, buildEnvExample(config));
  Object.assign(out, buildEnvValidation(config));
  Object.assign(out, buildSecureStoreHelper(config));
  Object.assign(out, buildI18nBundle(config));
  Object.assign(out, buildApiLayer(config));
  Object.assign(out, buildStorageLayer(config));
  Object.assign(out, buildAuthLayer(config));
  Object.assign(out, buildTodoState(config));
  Object.assign(out, buildThemeFile(config));
  Object.assign(out, buildProfileForm(config));
  Object.assign(out, buildScreens(config));
  Object.assign(out, layoutPlaceholderFiles(config));

  return out;
}

function buildEnvExample(config: GenerationConfig): Record<string, string> {
  const lines = [
    "## Copy to .env locally (not committed by default)",
    "EXPO_PUBLIC_API_URL=https://api.example.com",
  ];
  if (config.features.envValidation) {
    lines.push("", "## Validated in lib/env.ts when envValidation is enabled");
  }
  return { ".env.example": lines.join("\n") + "\n" };
}

function buildEnvValidation(config: GenerationConfig): Record<string, string> {
  if (!config.features.envValidation) return {};
  return {
    "lib/env.ts": `import { z } from 'zod';

const envSchema = z.object({
  EXPO_PUBLIC_API_URL: z.string().url().optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

export function getEnv(): AppEnv {
  return envSchema.parse({
    EXPO_PUBLIC_API_URL: process.env.EXPO_PUBLIC_API_URL,
  });
}
`,
  };
}

function buildSecureStoreHelper(config: GenerationConfig): Record<string, string> {
  if (!config.features.secureStore || config.runtime !== "expo") return {};
  return {
    "lib/storage/secure-store.ts": `import * as SecureStore from 'expo-secure-store';

export const secureKeys = {
  authToken: 'authToken',
} as const;

export async function getSecureItem(key: string): Promise<string | null> {
  return SecureStore.getItemAsync(key);
}

export async function setSecureItem(key: string, value: string): Promise<void> {
  await SecureStore.setItemAsync(key, value);
}

export async function deleteSecureItem(key: string): Promise<void> {
  await SecureStore.deleteItemAsync(key);
}
`,
  };
}

function buildThemeFile(config: GenerationConfig): Record<string, string> {
  if (config.features.styling === "nativewind") return {};
  const { constantsTheme } = resolveLayoutPaths(config);
  return {
    [constantsTheme]: `export const palette = {
  background: '#0b0f14',
  foreground: '#e8eef5',
  muted: '#9aa4b2',
  accent: '#3b82f6',
  border: '#1e293b',
} as const;
`,
  };
}

function buildI18nBundle(config: GenerationConfig): Record<string, string> {
  if (!config.features.i18n) return {};
  return {
    "lib/i18n/locales/en.json": JSON.stringify(
      {
        hello: "Hello",
        home_title: "NativeForge starter",
        todo_title: "Tasks",
        login: "Sign in",
        email: "Email",
        password: "Password",
      },
      null,
      2
    ),
    "lib/i18n/index.ts": `import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';

import en from './locales/en.json';

void i18n.use(initReactI18next).init({
  compatibilityJSON: 'v4',
  lng: Localization.getLocales()[0]?.languageCode ?? 'en',
  fallbackLng: 'en',
  resources: { en: { translation: en } },
  interpolation: { escapeValue: false },
});

export default i18n;
`,
    "lib/i18n/register.ts": `import './index';
`,
  };
}

function buildApiLayer(config: GenerationConfig): Record<string, string> {
  const out: Record<string, string> = {};
  if (config.features.axios) {
    out["lib/api/client.ts"] = `import axios from 'axios';

export const apiClient = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL ?? 'https://httpbin.org',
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

    out["lib/api/ping.ts"] = `${importClient}
export async function fetchPing() {
  ${fetcher}
}

export const demoQueryKey = ['ping'] as const;
`;
  }

  return out;
}

function buildStorageLayer(config: GenerationConfig): Record<string, string> {
  if (!config.features.mmkv) return {};
  return {
    "lib/storage/mmkv.ts": `import { MMKV } from 'react-native-mmkv';

export const kv = new MMKV({ id: 'nativeforge-demo' });

export const storageKeys = {
  authToken: 'authToken',
} as const;
`,
  };
}

function buildAuthLayer(config: GenerationConfig): Record<string, string> {
  if (config.template !== "auth") return {};

  const persistMmkv = config.features.mmkv;
  const persistSecure =
    config.features.secureStore && config.runtime === "expo" && !persistMmkv;
  const { sessionModule } = resolveLayoutPaths(config);

  const persistImports = persistMmkv
    ? `import { kv, storageKeys } from '@/lib/storage/mmkv';`
    : persistSecure
      ? `import {
  deleteSecureItem,
  getSecureItem,
  secureKeys,
  setSecureItem,
} from '@/lib/storage/secure-store';`
      : "";

  const initialToken = persistMmkv
    ? `(kv.getString(storageKeys.authToken) ?? null)`
    : persistSecure
      ? `null /* loaded in useEffect */`
      : `null`;

  const loadEffect = persistSecure
    ? `
  React.useEffect(() => {
    void getSecureItem(secureKeys.authToken).then((t) => {
      if (t) setToken(t);
    });
  }, []);`
    : "";

  const signInPersist = persistMmkv
    ? `kv.set(storageKeys.authToken, t);`
    : persistSecure
      ? `void setSecureItem(secureKeys.authToken, t);`
      : ``;

  const signOutPersist = persistMmkv
    ? `kv.delete(storageKeys.authToken);`
    : persistSecure
      ? `void deleteSecureItem(secureKeys.authToken);`
      : ``;

  return {
    [sessionModule]: `import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
${persistImports}

type SessionCtx = {
  token: string | null;
  signIn: (token: string) => void;
  signOut: () => void;
};

const Ctx = createContext<SessionCtx | undefined>(undefined);

const initialToken = ${initialToken};

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(initialToken);
${loadEffect}

  const signIn = useCallback((t: string) => {
    setToken(t);
    ${signInPersist}
  }, []);

  const signOut = useCallback(() => {
    setToken(null);
    ${signOutPersist}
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
`,
  };
}

function buildTodoState(config: GenerationConfig): Record<string, string> {
  if (config.template !== "todo" || !config.features.stateZustand) return {};

  const { tasksStore } = resolveLayoutPaths(config);

  return {
    [tasksStore]: `import { create } from 'zustand';

export type TodoItem = { id: string; title: string; done: boolean };

type State = {
  items: TodoItem[];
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
`,
  };
}

function buildProfileForm(config: GenerationConfig): Record<string, string> {
  if (!config.features.rhfAndZod || config.features.styling === "nativewind")
    return {};
  const { sharedProfileForm } = resolveLayoutPaths(config);
  return {
    [sharedProfileForm]: `import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { palette } from '@/constants/theme';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const schema = z.object({
  name: z.string().min(2, 'Too short'),
});

type FormValues = z.infer<typeof schema>;

export function ProfileForm({
  onSubmitted,
}: {
  onSubmitted?: (name: string) => void;
}) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  });

  return (
    <View style={styles.box}>
      <Text style={styles.label}>Name</Text>
      <Controller
        control={form.control}
        name="name"
        render={({ field }) => (
          <TextInput
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            placeholder="Ada Lovelace"
            placeholderTextColor={palette.muted}
            style={styles.input}
          />
        )}
      />
      {form.formState.errors.name?.message ? (
        <Text style={styles.error}>{form.formState.errors.name.message}</Text>
      ) : null}
      <Pressable
        style={styles.button}
        onPress={form.handleSubmit((v) => onSubmitted?.(v.name))}
      >
        <Text style={styles.buttonText}>Save</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 8 },
  label: { color: palette.foreground, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 8,
    padding: 12,
    color: palette.foreground,
    backgroundColor: '#0f172a',
  },
  error: { color: '#f87171', fontSize: 12 },
  button: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: palette.accent,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  buttonText: { color: '#fff', fontWeight: '700' },
});
`,
  };
}

function buildScreens(config: GenerationConfig): Record<string, string> {
  const nw = config.features.styling === "nativewind";
  switch (config.template) {
    case "blank":
      return buildBlankScreens(config, nw);
    case "todo":
      return buildTodoScreens(config, nw);
    case "auth":
      return buildAuthScreens(config, nw);
    case "tabs":
      return buildTabsScreens(config, nw);
    default:
      return {};
  }
}

function buildTabsScreens(
  config: GenerationConfig,
  nw: boolean,
): Record<string, string> {
  const title = config.displayName ?? config.projectName;
  const tabLayout = `import { Tabs } from 'expo-router';

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: true }}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore' }} />
    </Tabs>
  );
}
`;

  const homeNw = `import { Text, View } from 'react-native';

export default function HomeTab() {
  return (
    <View className="flex-1 items-center justify-center gap-2 bg-white px-6 dark:bg-neutral-950">
      <Text className="text-xl font-semibold text-neutral-900 dark:text-white">${title}</Text>
      <Text className="text-sm text-neutral-600 dark:text-neutral-300">
        Expo Router tabs · NativeForge
      </Text>
    </View>
  );
}
`;

  const exploreNw = `import { Text, View } from 'react-native';

export default function ExploreTab() {
  return (
    <View className="flex-1 items-center justify-center bg-white px-6 dark:bg-neutral-950">
      <Text className="text-base text-neutral-700 dark:text-neutral-200">
        Second tab — add settings, profile, or more stacks here.
      </Text>
    </View>
  );
}
`;

  const paletteImport =
    config.features.styling === "nativewind"
      ? ""
      : `import { palette } from '@/constants/theme';`;

  const homeSs = `import { StyleSheet, Text, View } from 'react-native';
${paletteImport}

export default function HomeTab() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>${title}</Text>
      <Text style={styles.sub}>Expo Router tabs · NativeForge</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24, backgroundColor: palette.background },
  title: { fontSize: 22, fontWeight: '700', color: palette.foreground },
  sub: { fontSize: 14, color: palette.muted },
});
`;

  const exploreSs = `import { StyleSheet, Text, View } from 'react-native';
${paletteImport}

export default function ExploreTab() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Second tab — add settings or profile here.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: palette.background },
  text: { fontSize: 16, color: palette.foreground },
});
`;

  return {
    "app/(tabs)/_layout.tsx": tabLayout,
    "app/(tabs)/index.tsx": nw ? homeNw : homeSs,
    "app/(tabs)/explore.tsx": nw ? exploreNw : exploreSs,
    "app/index.tsx": `import { Redirect } from 'expo-router';

export default function Index() {
  return <Redirect href="/(tabs)" />;
}
`,
  };
}

function buildBlankScreens(
  config: GenerationConfig,
  nw: boolean
): Record<string, string> {
  const out: Record<string, string> = {};

  const themedImport =
    config.features.styling === "nativewind"
      ? ""
      : `import { palette } from '@/constants/theme';`;

  const titleInner = config.features.i18n
    ? `{t('hello')}`
    : `{${JSON.stringify(config.displayName ?? config.projectName)}}`;

  const useT = config.features.i18n ? `import { useTranslation } from 'react-i18next';` : "";

  const hook = config.features.i18n ? `const { t } = useTranslation();\n  ` : "";

  const queryDemo = config.features.tanstackQuery
    ? `
import { useQuery } from '@tanstack/react-query';

import { demoQueryKey, fetchPing } from '@/lib/api/ping';
`
    : "";

  const queryBlock = config.features.tanstackQuery
    ? `
  const ping = useQuery({ queryKey: demoQueryKey, queryFn: fetchPing });
`
    : "";

  const queryUi = config.features.tanstackQuery
    ? `
      <Text style={styles.muted}>
        TanStack Query demo: {ping.isLoading ? 'loading…' : ping.isError ? 'error' : 'ok'}
      </Text>`
    : "";

  if (nw) {
    out["app/index.tsx"] = `${useT}
import { Link } from 'expo-router';
import { Text, View } from 'react-native';
${queryDemo}

export default function Home() {
  ${hook}${queryBlock}
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-white px-6 dark:bg-neutral-950">
      <Text className="text-center text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
        ${config.features.i18n ? "{t('hello')}" : config.displayName ?? config.projectName}
      </Text>
      <Text className="text-center text-sm text-neutral-600 dark:text-neutral-300">
        Expo + Expo Router · NativeForge generated
      </Text>
      ${config.features.tanstackQuery ? `<Text className="text-xs text-neutral-500">Query: {ping.isLoading ? 'loading…' : ping.isError ? 'error' : 'ok'}</Text>` : ""}
      ${
        config.features.navigation
          ? `<Link href="/about"><Text className="text-base font-semibold text-sky-600">Open sample screen</Text></Link>`
          : ""
      }
    </View>
  );
}
`;
  } else {
    out["app/index.tsx"] = `import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
${themedImport}
${useT}
${queryDemo}

export default function Home() {
  ${hook}${queryBlock}
  return (
    <View style={styles.container}>
      <Text style={styles.title}>${titleInner}</Text>
      <Text style={styles.subtitle}>
        Expo + Expo Router · NativeForge generated
      </Text>
      ${queryUi}
      ${
        config.features.navigation
          ? `<Link style={styles.link} href="/about">Open sample screen</Link>`
          : ""
      }
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
    backgroundColor: palette.background,
  },
  title: {
    textAlign: 'center',
    color: palette.foreground,
    fontSize: 24,
    fontWeight: '700',
  },
  subtitle: { textAlign: 'center', color: palette.muted },
  muted: { textAlign: 'center', color: palette.muted, fontSize: 12 },
  link: {
    marginTop: 8,
    color: palette.accent,
    fontSize: 16,
    fontWeight: '700',
  },
});
`;
  }

  if (config.features.navigation) {
    if (nw) {
      out["app/about.tsx"] = `import { Stack } from 'expo-router';
import { Text, View } from 'react-native';

export default function About() {
  return (
    <View className="flex-1 gap-4 bg-white px-6 pt-16 dark:bg-neutral-950">
      <Stack.Screen options={{ title: 'About', headerShown: true }} />
      <Text className="text-lg font-semibold text-neutral-900 dark:text-neutral-50">
        Sample routed screen
      </Text>
      <Text className="text-neutral-600 dark:text-neutral-300">
        This route exists because you enabled the Navigation package group.
      </Text>
    </View>
  );
}
`;
    } else {
      out["app/about.tsx"] = `import { Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/theme';

export default function About() {
  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'About', headerShown: true }} />
      <Text style={styles.title}>Sample routed screen</Text>
      <Text style={styles.body}>
        This route exists because you enabled the Navigation package group.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 12,
    paddingHorizontal: 24,
    paddingTop: 56,
    backgroundColor: palette.background,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: palette.foreground,
  },
  body: { color: palette.muted, lineHeight: 20 },
});
`;
    }
  }

  if (
    config.features.rhfAndZod &&
    config.features.styling !== "nativewind"
  ) {
    const extra = `
${profileFormImportLine(config)}

      <ProfileForm />`;
    // inject before closing fragment - brittle; append to index body for blank
    out["app/index.tsx"] = out["app/index.tsx"]!.replace(
      "</View>",
      `${extra}
    </View>`
    );
  }

  return out;
}

function todoListScreenSource(config: GenerationConfig, nw: boolean): string {
  const storeLine = config.features.stateZustand
    ? `${tasksStoreImportLine(config)}
`
    : "";

  const zPart = config.features.stateZustand
    ? `
  const items = useTodoStore((s) => s.items);
  const add = useTodoStore((s) => s.add);
  const toggle = useTodoStore((s) => s.toggle);`
    : `
  const [items, setItems] = React.useState<
    { id: string; title: string; done: boolean }[]
  >([]);
  const add = React.useCallback((title: string) => {
    setItems((prev) => [
      ...prev,
      { id: Math.random().toString(36).slice(2), title, done: false },
    ]);
  }, []);
  const toggle = React.useCallback((id: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it))
    );
  }, []);`;

  const reactImport = config.features.stateZustand
    ? ""
    : `import * as React from 'react';
`;

  const i18nImport = config.features.i18n
    ? `import { useTranslation } from 'react-i18next';
`
    : "";

  const i18nHook = config.features.i18n ? `const { t } = useTranslation();\n  ` : "";

  if (nw) {
    return `${reactImport}${i18nImport}
import { useState } from 'react';
import { Pressable, FlatList, Text, TextInput, View } from 'react-native';
${storeLine}

export default function TodoList() {
  ${i18nHook}
  const [draft, setDraft] = useState('');${zPart}

  return (
    <View className="flex-1 gap-4 bg-white px-4 pt-14 dark:bg-neutral-950">
      <Text className="text-xl font-bold text-neutral-900 dark:text-white">
        ${config.features.i18n ? "{t('todo_title')}" : "Tasks"}
      </Text>
      <View className="flex-row gap-2">
        <TextInput
          className="min-w-0 flex-1 rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
          placeholder="Add a task"
          placeholderTextColor="#9ca3af"
          value={draft}
          onChangeText={setDraft}
        />
        <Pressable
          className="justify-center rounded-lg bg-sky-600 px-4 py-2"
          onPress={() => {
            const t2 = draft.trim();
            if (!t2) return;
            add(t2);
            setDraft('');
          }}
        >
          <Text className="font-semibold text-white">Add</Text>
        </Pressable>
      </View>
      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        ListEmptyComponent={<Text className="text-neutral-500">No tasks yet.</Text>}
        renderItem={({ item }) => (
          <Pressable
            className="border-b border-neutral-200 py-3 dark:border-neutral-800"
            onPress={() => toggle(item.id)}
            accessibilityRole="button"
          >
            <Text
              className={
                item.done
                  ? 'text-neutral-400 line-through'
                  : 'text-neutral-900 dark:text-white'
              }
            >
              {item.title}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}
`;
  }

  return `${reactImport}${i18nImport}
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { palette } from '@/constants/theme';
${storeLine}

export default function TodoList() {
  ${i18nHook}
  const [draft, setDraft] = useState('');${zPart}

  return (
    <View style={styles.wrap}>
      <Text style={styles.h1}>${config.features.i18n ? "{t('todo_title')}" : "Tasks"}</Text>
      <View style={styles.row}>
        <TextInput
          style={styles.input}
          placeholder="Add a task"
          placeholderTextColor={palette.muted}
          value={draft}
          onChangeText={setDraft}
        />
        <Pressable
          style={styles.addBtn}
          onPress={() => {
            const t2 = draft.trim();
            if (!t2) return;
            add(t2);
            setDraft('');
          }}
        >
          <Text style={styles.addLabel}>Add</Text>
        </Pressable>
      </View>
      <FlatList
        data={items}
        keyExtractor={(it) => it.id}
        ListEmptyComponent={<Text style={styles.empty}>No tasks yet.</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.item} onPress={() => toggle(item.id)} accessibilityRole="button">
            <Text
              style={[styles.itemLabel, item.done && styles.itemDone]}
            >
              {item.title}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: 12, paddingHorizontal: 16, paddingTop: 56, backgroundColor: palette.background },
  h1: { fontSize: 22, fontWeight: '700', color: palette.foreground },
  row: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: palette.foreground,
  },
  addBtn: { justifyContent: 'center', backgroundColor: palette.accent, paddingHorizontal: 16, borderRadius: 8 },
  addLabel: { color: '#fff', fontWeight: '700' },
  empty: { color: palette.muted },
  item: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: palette.border },
  itemLabel: { color: palette.foreground, fontSize: 16 },
  itemDone: { textDecorationLine: 'line-through', color: palette.muted },
});
`;
}

function buildTodoScreens(
  config: GenerationConfig,
  nw: boolean
): Record<string, string> {
  const listSource = todoListScreenSource(config, nw);
  if (config.features.navigation) {
    const homeNw = config.features.styling === "nativewind";
    const home = homeNw
      ? `import { Link } from 'expo-router';
import { Text, View } from 'react-native';

export default function Home() {
  return (
    <View className="flex-1 items-center justify-center gap-3 px-6 dark:bg-neutral-950">
      <Text className="text-center text-lg text-neutral-900 dark:text-white">
        Open your task list on a separate route.
      </Text>
      <Link href="/tasks"><Text className="text-xl font-semibold text-sky-600">Go to tasks →</Text></Link>
    </View>
  );
}
`
      : `import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '@/constants/theme';

export default function Home() {
  return (
    <View style={styles.box}>
      <Text style={styles.p}>Open your task list on a separate route.</Text>
      <Link style={styles.link} href="/tasks">Go to tasks →</Link>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, backgroundColor: palette.background },
  p: { textAlign: 'center', color: palette.foreground },
  link: { color: palette.accent, fontSize: 18, fontWeight: '700' },
});
`;
    return {
      "app/index.tsx": home,
      "app/tasks.tsx": listSource,
    };
  }

  return { "app/index.tsx": listSource };
}

function buildAuthScreens(
  config: GenerationConfig,
  nw: boolean
): Record<string, string> {
  const loginNw = nw
    ? `import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

${sessionImportLine(config)}

export default function Login() {
  const router = useRouter();
  const { signIn } = useSession();
  const [email, setEmail] = useState('demo@nativeforge.dev');
  const [password, setPassword] = useState('********');

  return (
    <View className="flex-1 justify-center gap-4 bg-white px-6 dark:bg-neutral-950">
      <Text className="text-2xl font-bold text-neutral-900 dark:text-white">
        Sign in (demo)
      </Text>
      <Text className="text-neutral-600 dark:text-neutral-400">
        No real backend — this stores a fake token so you can wire APIs later.
      </Text>
      <TextInput
        className="rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        className="rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <Pressable
        className="rounded-lg bg-sky-600 py-3"
        onPress={() => {
          signIn('demo-token');
          router.replace('/home');
        }}
      >
        <Text className="text-center font-semibold text-white">Continue</Text>
      </Pressable>
    </View>
  );
}
`
    : `import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

${sessionImportLine(config)}
import { palette } from '@/constants/theme';

export default function Login() {
  const router = useRouter();
  const { signIn } = useSession();
  const [email, setEmail] = useState('demo@nativeforge.dev');
  const [password, setPassword] = useState('********');

  return (
    <View style={styles.wrap}>
      <Text style={styles.h1}>Sign in (demo)</Text>
      <Text style={styles.sub}>
        No real backend — this stores a fake token so you can wire APIs later.
      </Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry />
      <Pressable
        style={styles.btn}
        onPress={() => {
          signIn('demo-token');
          router.replace('/home');
        }}
      >
        <Text style={styles.btnText}>Continue</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', gap: 12, paddingHorizontal: 24, backgroundColor: palette.background },
  h1: { fontSize: 24, fontWeight: '800', color: palette.foreground },
  sub: { color: palette.muted, lineHeight: 20 },
  input: {
    borderWidth: 1,
    borderColor: palette.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: palette.foreground,
    backgroundColor: '#0f172a',
  },
  btn: { backgroundColor: palette.accent, paddingVertical: 14, borderRadius: 10 },
  btnText: { textAlign: 'center', color: '#fff', fontWeight: '700' },
});
`;

  const homeNw = nw
    ? `import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

${sessionImportLine(config)}

export default function Home() {
  const router = useRouter();
  const { signOut, token } = useSession();
  return (
    <View className="flex-1 justify-center gap-3 bg-white px-6 dark:bg-neutral-950">
      <Text className="text-2xl font-semibold text-neutral-900 dark:text-white">
        You are signed in
      </Text>
      <Text className="font-mono text-xs text-neutral-500 dark:text-neutral-400">Token: {token}</Text>
      <Pressable
        className="mt-4 rounded-lg border border-neutral-300 py-3 dark:border-neutral-700"
        onPress={() => {
          signOut();
          router.replace('/login');
        }}
      >
        <Text className="text-center font-semibold text-neutral-900 dark:text-white">
          Sign out
        </Text>
      </Pressable>
    </View>
  );
}
`
    : `import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

${sessionImportLine(config)}
import { palette } from '@/constants/theme';

export default function Home() {
  const router = useRouter();
  const { signOut, token } = useSession();
  return (
    <View style={styles.wrap}>
      <Text style={styles.h1}>You are signed in</Text>
      <Text style={styles.mono}>Token: {token}</Text>
      <Pressable style={styles.outline} onPress={() => { signOut(); router.replace('/login'); }}>
        <Text style={styles.outlineText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', gap: 12, paddingHorizontal: 24, backgroundColor: palette.background },
  h1: { fontSize: 22, fontWeight: '700', color: palette.foreground },
  mono: { fontFamily: 'Menlo', fontSize: 11, color: palette.muted },
  outline: { marginTop: 16, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: palette.border },
  outlineText: { textAlign: 'center', fontWeight: '700', color: palette.foreground },
});
`;

  const gate = `import { Redirect } from 'expo-router';

${sessionImportLine(config)}

export default function Index() {
  const { token } = useSession();
  if (token) return <Redirect href="/home" />;
  return <Redirect href="/login" />;
}
`;

  return {
    "app/index.tsx": gate,
    "app/login.tsx": loginNw,
    "app/home.tsx": homeNw,
  };
}