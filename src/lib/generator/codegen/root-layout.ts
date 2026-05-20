import type { GenerationConfig } from "../types";
import { resolveLayoutPaths } from "./layout-paths";

export function buildRootLayout(config: GenerationConfig): string {
  const f = config.features;
  const imports: string[] = [];
  if (f.styling === "nativewind") {
    imports.push(`import '../global.css';`);
  }
  if (f.i18n) {
    imports.push(`import '@/lib/i18n/register';`);
  }

  const stackImport = `import { Stack } from 'expo-router';`;
  const gestureImport = f.navigation
    ? `import { GestureHandlerRootView } from 'react-native-gesture-handler';`
    : "";

  const sessionImport =
    config.template === "auth"
      ? `import { SessionProvider } from '${resolveLayoutPaths(config).sessionImport}';`
      : "";

  const queryImports = f.tanstackQuery
    ? `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';`
    : "";
  const i18nImports = f.i18n
    ? `import i18n from '@/lib/i18n';\nimport { I18nextProvider } from 'react-i18next';`
    : "";

  const queryClientBlock = f.tanstackQuery
    ? `const queryClient = new QueryClient();`
    : "";

  const header = [
    ...imports,
    stackImport,
    gestureImport,
    sessionImport,
    queryImports,
    i18nImports,
    `import { StatusBar } from 'expo-status-bar';`,
  ]
    .filter(Boolean)
    .join("\n");

  let inner = `<Stack
        screenOptions={{
          headerTitleAlign: 'center',
        }}
      />`;

  if (f.tanstackQuery) {
    inner = `<QueryClientProvider client={queryClient}>
        ${inner}
      </QueryClientProvider>`;
  }

  if (f.i18n) {
    inner = `<I18nextProvider i18n={i18n}>
        ${inner}
      </I18nextProvider>`;
  }

  if (config.template === "auth") {
    inner = `<SessionProvider>
        ${inner}
      </SessionProvider>`;
  }

  inner = `      <StatusBar style="auto" />\n      ${inner}`;

  if (f.navigation) {
    inner = `<GestureHandlerRootView style={{ flex: 1 }}>
        ${inner}
      </GestureHandlerRootView>`;
  }

  return `${header}

${queryClientBlock}

export default function RootLayout() {
  return (
${inner}
  );
}
`;
}
