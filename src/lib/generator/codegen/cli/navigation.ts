import type { GenerationConfig } from "../../types";
import { resolveLayoutPaths, type CliScreenId } from "../layout-paths";

export function buildCliNavigationFiles(
  config: GenerationConfig
): Record<string, string> {
  const paths = resolveLayoutPaths(config);
  const screens = getScreenNames(config);

  const paramList = screens.map((s) => `  ${s}: undefined;`).join("\n");

  const screenToFile = (name: string): CliScreenId => {
    if (name === "Tasks") return "Tasks";
    if (name === "Login") return "Login";
    if (name === "About") return "About";
    return "Home";
  };

  const imports = screens
    .map((s) => {
      const id = screenToFile(s);
      const mod = paths.cliScreenImport(id);
      const comp = `${id}Screen`;
      return `import { ${comp} } from '${mod}';`;
    })
    .join("\n");

  const stackScreens = screens
    .map((s) => {
      const comp = `${screenToFile(s)}Screen`;
      return `      <Stack.Screen name="${s}" component={${comp}} />`;
    })
    .join("\n");

  const initial = getInitialRoute(config);

  const authInitial =
    config.template === "auth"
      ? `
  const { token } = useSession();
  const initialRoute = token ? 'Home' : 'Login';`
      : "";
  const sessionImport =
    config.template === "auth"
      ? `import { useSession } from '${paths.sessionImport}';`
      : "";

  return {
    "src/navigation/types.ts": `export type RootStackParamList = {
${paramList}
};
`,
    "src/navigation/RootNavigator.tsx": `import { createNativeStackNavigator } from '@react-navigation/native-stack';
${sessionImport}
${imports}

import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {${authInitial}
  return (
    <Stack.Navigator
      initialRouteName={${config.template === "auth" ? "initialRoute" : `'${initial}'`}}
      screenOptions={{ headerTitleAlign: 'center' }}
    >
${stackScreens}
    </Stack.Navigator>
  );
}
`,
  };
}

function getScreenNames(config: GenerationConfig): string[] {
  if (config.template === "auth") return ["Login", "Home"];
  if (config.template === "todo") {
    return config.features.navigation ? ["Home", "Tasks"] : ["Tasks"];
  }
  if (config.features.navigation) return ["Home", "About"];
  return ["Home"];
}

function getInitialRoute(config: GenerationConfig): string {
  if (config.template === "todo" && !config.features.navigation) return "Tasks";
  return "Home";
}
