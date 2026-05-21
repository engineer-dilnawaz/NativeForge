import type { GenerationConfig } from "../types";

export type LayoutPaths = {
  /** Path prefix: empty for Expo, `src/` for RN CLI */
  root: string;
  constantsTheme: string;
  sharedProfileForm: string;
  sessionModule: string;
  sessionImport: string;
  tasksStore: string;
  tasksStoreImport: string;
  profileFormImport: string;
  hooksIndex: string;
  typesIndex: string;
  atomicPlaceholders: string[];
  cliScreen: (screen: CliScreenId) => string;
  cliScreenImport: (screen: CliScreenId) => string;
  expoTasksRoute: string;
};

export type CliScreenId =
  | "Home"
  | "About"
  | "Tasks"
  | "Login";

function join(root: string, path: string): string {
  return root ? `${root}${path}` : path;
}

function toImportAlias(filePath: string, isCli: boolean): string {
  const withoutSrc = isCli && filePath.startsWith("src/")
    ? filePath.slice(4)
    : filePath;
  const noExt = withoutSrc.replace(/\.(tsx?|jsx?)$/, "");
  return `@/${noExt}`;
}

export function resolveLayoutPaths(config: GenerationConfig): LayoutPaths {
  const isCli = config.runtime === "rn-cli";
  const root = isCli ? "src/" : "";
  const arch = config.architecture;

  const constantsTheme = join(root, "constants/theme.ts");
  let sharedProfileForm = join(root, "components/ProfileForm.tsx");
  let sessionModule = join(root, "lib/session/session.tsx");
  let tasksStore = join(root, "models/tasksStore.ts");
  const atomicPlaceholders: string[] = [];
  const hooksIndex = join(root, "hooks/index.ts");
  const typesIndex = join(root, "types/index.ts");

  if (arch === "feature-based") {
    sessionModule = join(root, "features/session/session.tsx");
    tasksStore = join(root, "features/tasks/store.ts");
    if (isCli) {
      atomicPlaceholders.push(
        join(root, "screens/.gitkeep"),
        join(root, "hooks/.gitkeep"),
        join(root, "types/.gitkeep"),
      );
    } else {
      atomicPlaceholders.push(join(root, "screens/.gitkeep"));
      atomicPlaceholders.push(
        join(root, "hooks/.gitkeep"),
        join(root, "types/.gitkeep"),
      );
    }
  } else if (arch === "atomic") {
    sessionModule = join(root, "lib/session/session.tsx");
    tasksStore = join(root, "models/tasksStore.ts");
    sharedProfileForm = join(root, "components/organisms/ProfileForm.tsx");
    atomicPlaceholders.push(
      join(root, "components/atoms/.gitkeep"),
      join(root, "components/molecules/.gitkeep"),
      join(root, "components/organisms/.gitkeep"),
      join(root, "hooks/.gitkeep"),
      join(root, "types/.gitkeep"),
    );
    if (isCli) {
      atomicPlaceholders.push(join(root, "screens/.gitkeep"));
    } else {
      atomicPlaceholders.push(join(root, "screens/.gitkeep"));
    }
  } else {
    sessionModule = join(root, "controllers/session.ts");
    tasksStore = join(root, "models/tasksStore.ts");
    if (isCli) {
      atomicPlaceholders.push(
        join(root, "models/.gitkeep"),
        join(root, "views/.gitkeep"),
        join(root, "controllers/.gitkeep"),
        join(root, "hooks/.gitkeep"),
        join(root, "types/.gitkeep"),
      );
    } else {
      atomicPlaceholders.push(
        join(root, "models/.gitkeep"),
        join(root, "views/.gitkeep"),
        join(root, "controllers/.gitkeep"),
        join(root, "hooks/.gitkeep"),
        join(root, "types/.gitkeep"),
      );
    }
  }

  const sessionImport = toImportAlias(sessionModule, isCli);
  const tasksStoreImport = toImportAlias(tasksStore, isCli);
  const profileFormImport = toImportAlias(sharedProfileForm, isCli);

  const cliScreen = (screen: CliScreenId): string => {
    const file = `${screen}Screen.tsx`;
    if (arch === "feature-based") {
      if (screen === "Tasks")
        return join(root, "features/tasks/screens/TasksScreen.tsx");
      if (screen === "Login")
        return join(root, "features/session/screens/LoginScreen.tsx");
      if (screen === "Home" && config.template === "auth")
        return join(root, "features/session/screens/HomeScreen.tsx");
      if (screen === "Home" && config.template === "todo")
        return join(root, "features/tasks/screens/HomeScreen.tsx");
      return join(root, `screens/${file}`);
    }
    if (arch === "atomic") {
      return join(root, `screens/${file}`);
    }
    return join(root, `views/${file}`);
  };

  const cliScreenImport = (screen: CliScreenId): string =>
    toImportAlias(cliScreen(screen), isCli);

  return {
    root,
    constantsTheme,
    sharedProfileForm,
    sessionModule,
    sessionImport,
    tasksStore,
    tasksStoreImport,
    profileFormImport,
    hooksIndex,
    typesIndex,
    atomicPlaceholders,
    cliScreen,
    cliScreenImport,
    expoTasksRoute: "app/tasks.tsx",
  };
}

export function expoTailwindContentGlobs(config: GenerationConfig): string[] {
  const arch = config.architecture;
  const base = ["'./app/**/*.{js,jsx,ts,tsx}'", "'./app/(tabs)/**/*.{js,jsx,ts,tsx}'"];
  if (arch === "feature-based") {
    return [
      ...base,
      "'./components/**/*.{js,jsx,ts,tsx}'",
      "'./features/**/*.{js,jsx,ts,tsx}'",
      "'./screens/**/*.{js,jsx,ts,tsx}'",
    ];
  }
  if (arch === "atomic") {
    return [
      ...base,
      "'./components/**/*.{js,jsx,ts,tsx}'",
      "'./screens/**/*.{js,jsx,ts,tsx}'",
    ];
  }
  return [
    ...base,
    "'./components/**/*.{js,jsx,ts,tsx}'",
    "'./views/**/*.{js,jsx,ts,tsx}'",
    "'./models/**/*.{js,jsx,ts,tsx}'",
    "'./controllers/**/*.{js,jsx,ts,tsx}'",
  ];
}

export function cliTailwindContentGlobs(): string {
  return `'./App.tsx', './src/**/*.{js,jsx,ts,tsx}'`;
}

export function layoutPlaceholderFiles(
  config: GenerationConfig,
): Record<string, string> {
  const paths = resolveLayoutPaths(config);
  const out: Record<string, string> = {};
  for (const p of paths.atomicPlaceholders) {
    out[p] = "";
  }
  out[paths.hooksIndex] = `/** Shared hooks — add useMyHook.ts exports here */\nexport {};\n`;
  out[paths.typesIndex] = `/** Shared TypeScript types */\nexport type {};\n`;
  return out;
}
