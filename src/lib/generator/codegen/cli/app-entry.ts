import type { GenerationConfig } from "../../types";
import { resolveLayoutPaths } from "../layout-paths";

export function buildCliAppTsx(config: GenerationConfig): string {
  const f = config.features;
  const imports: string[] = [
    `import { NavigationContainer } from '@react-navigation/native';`,
    `import { SafeAreaProvider } from 'react-native-safe-area-context';`,
    `import { RootNavigator } from '@/navigation/RootNavigator';`,
  ];

  if (f.styling === "nativewind") imports.unshift(`import './global.css';`);
  if (f.tanstackQuery)
    imports.push(
      `import { QueryClient, QueryClientProvider } from '@tanstack/react-query';`
    );
  if (f.i18n) {
    imports.push(`import '@/lib/i18n';`);
    imports.push(`import { I18nextProvider } from 'react-i18next';`);
    imports.push(`import i18n from '@/lib/i18n';`);
  }
  if (config.template === "auth")
    imports.push(
      `import { SessionProvider } from '${resolveLayoutPaths(config).sessionImport}';`
    );

  const queryBlock = f.tanstackQuery ? `const queryClient = new QueryClient();\n\n` : "";

  let tree = `<RootNavigator />`;

  if (f.i18n) {
    tree = `<I18nextProvider i18n={i18n}>
        ${tree}
      </I18nextProvider>`;
  }
  if (f.tanstackQuery) {
    tree = `<QueryClientProvider client={queryClient}>
        ${tree}
      </QueryClientProvider>`;
  }
  if (config.template === "auth") {
    tree = `<SessionProvider>
        ${tree}
      </SessionProvider>`;
  }

  tree = `<SafeAreaProvider>
      <NavigationContainer>
        ${tree}
      </NavigationContainer>
    </SafeAreaProvider>`;

  return `${imports.join("\n")}

${queryBlock}export default function App() {
  return (
    ${tree}
  );
}
`;
}
