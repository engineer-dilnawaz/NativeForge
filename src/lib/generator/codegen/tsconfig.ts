import type { GenerationConfig } from "../types";

export function buildTsConfig(config: GenerationConfig): string {
  const includeNativeWind = config.features.styling === "nativewind";
  const incl = ["**/*.ts", "**/*.tsx", ".expo/types/**/*.ts", "expo-env.d.ts"];
  if (includeNativeWind) incl.push("nativewind-env.d.ts");
  const body = {
    extends: "expo/tsconfig.base",
    compilerOptions: {
      strict: true,
      paths: {
        "@/*": ["./*"],
      },
    },
    include: incl,
    exclude: ["node_modules"],
  };

  return JSON.stringify(body, null, 2) + "\n";
}
