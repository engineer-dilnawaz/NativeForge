import type { GenerationConfig } from "../../types";
import { resolveLayoutPaths } from "../layout-paths";

function sessionImportLine(config: GenerationConfig): string {
  return `import { useSession } from '${resolveLayoutPaths(config).sessionImport}';`;
}

function tasksStoreImportLine(config: GenerationConfig): string {
  return `import { useTodoStore } from '${resolveLayoutPaths(config).tasksStoreImport}';`;
}

export function buildCliScreenFiles(
  config: GenerationConfig
): Record<string, string> {
  const nw = config.features.styling === "nativewind";
  const palette = nw ? "" : `import { palette } from '@/constants/theme';`;
  const paths = resolveLayoutPaths(config);

  const out: Record<string, string> = {};

  if (config.template === "blank") {
    out[paths.cliScreen("Home")] = nw
      ? homeNw(config)
      : homeSheet(config, palette);
    if (config.features.navigation) {
      out[paths.cliScreen("About")] = nw ? aboutNw() : aboutSheet(palette);
    }
  }

  if (config.template === "todo") {
    out[paths.cliScreen("Tasks")] = buildTasksScreen(config, nw);
    if (config.features.navigation) {
      out[paths.cliScreen("Home")] = nw ? tasksHubNw() : tasksHubSheet(palette);
    }
  }

  if (config.template === "auth") {
    out[paths.cliScreen("Login")] = nw
      ? loginNw(config)
      : loginSheet(config, palette);
    out[paths.cliScreen("Home")] = nw
      ? authHomeNw(config)
      : authHomeSheet(config, palette);
  }

  return out;
}

function homeNw(config: GenerationConfig): string {
  return `import { View, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  return (
    <View className="flex-1 items-center justify-center gap-3 bg-neutral-950 px-6">
      <Text className="text-2xl font-semibold text-white">${config.displayName ?? config.projectName}</Text>
      <Text className="text-center text-neutral-400">React Native CLI · NativeForge</Text>
      ${
        config.features.navigation
          ? `<Text className="text-sky-400" onPress={() => navigation.navigate('About')}>About →</Text>`
          : ""
      }
    </View>
  );
}
`;
}

function homeSheet(config: GenerationConfig, paletteImport: string): string {
  return `import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
${paletteImport}
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>${config.displayName ?? config.projectName}</Text>
      <Text style={styles.sub}>React Native CLI · NativeForge</Text>
      ${
        config.features.navigation
          ? `<Pressable onPress={() => navigation.navigate('About')}><Text style={styles.link}>About →</Text></Pressable>`
          : ""
      }
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24, backgroundColor: palette.background },
  title: { fontSize: 24, fontWeight: '700', color: palette.foreground },
  sub: { color: palette.muted },
  link: { color: palette.accent, fontWeight: '700', marginTop: 8 },
});
`;
}

function aboutNw(): string {
  return `import { View, Text } from 'react-native';

export function AboutScreen() {
  return (
    <View className="flex-1 gap-4 bg-neutral-950 px-6 pt-4">
      <Text className="text-lg font-semibold text-white">About</Text>
      <Text className="text-neutral-400">Sample stack screen from NativeForge.</Text>
    </View>
  );
}
`;
}

function aboutSheet(paletteImport: string): string {
  return `import { StyleSheet, Text, View } from 'react-native';
${paletteImport}

export function AboutScreen() {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>About</Text>
      <Text style={styles.body}>Sample stack screen from NativeForge.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: 12, padding: 24, paddingTop: 16, backgroundColor: palette.background },
  title: { fontSize: 18, fontWeight: '700', color: palette.foreground },
  body: { color: palette.muted },
});
`;
}

function buildTasksScreen(config: GenerationConfig, nw: boolean): string {
  const storeLine = config.features.stateZustand
    ? `${tasksStoreImportLine(config)}`
    : "";
  const zPart = config.features.stateZustand
    ? `const items = useTodoStore((s) => s.items);
  const add = useTodoStore((s) => s.add);
  const toggle = useTodoStore((s) => s.toggle);`
    : `const [items, setItems] = React.useState<{ id: string; title: string; done: boolean }[]>([]);
  const add = (title: string) => setItems((p) => [...p, { id: String(Date.now()), title, done: false }]);
  const toggle = (id: string) => setItems((p) => p.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));`;

  const reactImport = config.features.stateZustand
    ? `import { useState } from 'react';`
    : `import React, { useState } from 'react';`;

  if (nw) {
    return `${reactImport}
import { FlatList, Pressable, Text, TextInput, View } from 'react-native';
${storeLine}

export function TasksScreen() {
  const [draft, setDraft] = useState('');
  ${zPart}

  return (
    <View className="flex-1 gap-4 bg-neutral-950 px-4 pt-4">
      <Text className="text-xl font-bold text-white">Tasks</Text>
      <View className="flex-row gap-2">
        <TextInput className="flex-1 rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-white" value={draft} onChangeText={setDraft} placeholder="Add task" placeholderTextColor="#6b7280" />
        <Pressable className="rounded-lg bg-sky-600 px-4 py-2 justify-center" onPress={() => { const t = draft.trim(); if (t) { add(t); setDraft(''); } }}>
          <Text className="font-semibold text-white">Add</Text>
        </Pressable>
      </View>
      <FlatList data={items} keyExtractor={(it) => it.id} renderItem={({ item }) => (
        <Pressable className="border-b border-neutral-800 py-3" onPress={() => toggle(item.id)}>
          <Text className={item.done ? 'text-neutral-500 line-through' : 'text-white'}>{item.title}</Text>
        </Pressable>
      )} />
    </View>
  );
}
`;
  }

  return `${reactImport}
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { palette } from '@/constants/theme';
${storeLine}

export function TasksScreen() {
  const [draft, setDraft] = useState('');
  ${zPart}

  return (
    <View style={styles.wrap}>
      <Text style={styles.h1}>Tasks</Text>
      <View style={styles.row}>
        <TextInput style={styles.input} value={draft} onChangeText={setDraft} placeholder="Add task" placeholderTextColor={palette.muted} />
        <Pressable style={styles.addBtn} onPress={() => { const t = draft.trim(); if (t) { add(t); setDraft(''); } }}>
          <Text style={styles.addLabel}>Add</Text>
        </Pressable>
      </View>
      <FlatList data={items} keyExtractor={(it) => it.id} renderItem={({ item }) => (
        <Pressable style={styles.item} onPress={() => toggle(item.id)}>
          <Text style={[styles.itemLabel, item.done && styles.done]}>{item.title}</Text>
        </Pressable>
      )} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, gap: 12, padding: 16, paddingTop: 16, backgroundColor: palette.background },
  h1: { fontSize: 22, fontWeight: '700', color: palette.foreground },
  row: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, borderWidth: 1, borderColor: palette.border, borderRadius: 8, padding: 10, color: palette.foreground },
  addBtn: { backgroundColor: palette.accent, paddingHorizontal: 16, justifyContent: 'center', borderRadius: 8 },
  addLabel: { color: '#fff', fontWeight: '700' },
  item: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: palette.border },
  itemLabel: { color: palette.foreground },
  done: { textDecorationLine: 'line-through', color: palette.muted },
});
`;
}

function tasksHubNw(): string {
  return `import { View, Text } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  return (
    <View className="flex-1 items-center justify-center bg-neutral-950 px-6">
      <Text className="mb-4 text-white">Your tasks live on another screen.</Text>
      <Text className="text-xl font-semibold text-sky-400" onPress={() => navigation.navigate('Tasks')}>Open tasks →</Text>
    </View>
  );
}
`;
}

function tasksHubSheet(paletteImport: string): string {
  return `import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
${paletteImport}
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.p}>Your tasks live on another screen.</Text>
      <Pressable onPress={() => navigation.navigate('Tasks')}>
        <Text style={styles.link}>Open tasks →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: palette.background },
  p: { color: palette.foreground, marginBottom: 12 },
  link: { color: palette.accent, fontSize: 18, fontWeight: '700' },
});
`;
}

function loginNw(config: GenerationConfig): string {
  return `import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
${sessionImportLine(config)}
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { signIn } = useSession();
  const [email, setEmail] = useState('demo@nativeforge.dev');

  return (
    <View className="flex-1 justify-center gap-4 bg-neutral-950 px-6">
      <Text className="text-2xl font-bold text-white">Sign in (demo)</Text>
      <TextInput className="rounded-lg border border-neutral-700 bg-neutral-900 px-3 py-2 text-white" value={email} onChangeText={setEmail} autoCapitalize="none" />
      <Pressable className="rounded-lg bg-sky-600 py-3" onPress={() => { signIn('demo-token'); navigation.replace('Home'); }}>
        <Text className="text-center font-semibold text-white">Continue</Text>
      </Pressable>
    </View>
  );
}
`;
}

function loginSheet(config: GenerationConfig, paletteImport: string): string {
  return `import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
${sessionImportLine(config)}
${paletteImport}
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const { signIn } = useSession();
  const [email, setEmail] = useState('demo@nativeforge.dev');

  return (
    <View style={styles.wrap}>
      <Text style={styles.h1}>Sign in (demo)</Text>
      <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" />
      <Pressable style={styles.btn} onPress={() => { signIn('demo-token'); navigation.replace('Home'); }}>
        <Text style={styles.btnText}>Continue</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', gap: 12, padding: 24, backgroundColor: palette.background },
  h1: { fontSize: 24, fontWeight: '800', color: palette.foreground },
  input: { borderWidth: 1, borderColor: palette.border, borderRadius: 8, padding: 12, color: palette.foreground, backgroundColor: '#0f172a' },
  btn: { backgroundColor: palette.accent, padding: 14, borderRadius: 10 },
  btnText: { textAlign: 'center', color: '#fff', fontWeight: '700' },
});
`;
}

function authHomeNw(config: GenerationConfig): string {
  return `import { Pressable, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
${sessionImportLine(config)}
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { signOut, token } = useSession();
  return (
    <View className="flex-1 justify-center gap-3 bg-neutral-950 px-6">
      <Text className="text-2xl font-semibold text-white">Signed in</Text>
      <Text className="font-mono text-xs text-neutral-500">{token}</Text>
      <Pressable className="mt-4 rounded-lg border border-neutral-700 py-3" onPress={() => { signOut(); navigation.replace('Login'); }}>
        <Text className="text-center font-semibold text-white">Sign out</Text>
      </Pressable>
    </View>
  );
}
`;
}

function authHomeSheet(config: GenerationConfig, paletteImport: string): string {
  return `import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
${sessionImportLine(config)}
${paletteImport}
import type { RootStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export function HomeScreen({ navigation }: Props) {
  const { signOut, token } = useSession();
  return (
    <View style={styles.wrap}>
      <Text style={styles.h1}>Signed in</Text>
      <Text style={styles.mono}>{token}</Text>
      <Pressable style={styles.outline} onPress={() => { signOut(); navigation.replace('Login'); }}>
        <Text style={styles.outlineText}>Sign out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', gap: 12, padding: 24, backgroundColor: palette.background },
  h1: { fontSize: 22, fontWeight: '700', color: palette.foreground },
  mono: { fontSize: 11, color: palette.muted },
  outline: { marginTop: 16, padding: 12, borderRadius: 10, borderWidth: 1, borderColor: palette.border },
  outlineText: { textAlign: 'center', fontWeight: '700', color: palette.foreground },
});
`;
}
