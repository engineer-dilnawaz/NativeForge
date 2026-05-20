import type { GenerationConfig } from "../types";

export function buildBabelConfig(config: GenerationConfig): string {
  const nw = config.features.styling === "nativewind";
  const reanimated = config.features.reanimated;

  const pluginLines: string[] = [];
  if (nw) pluginLines.push(`    'nativewind/babel',`);
  if (reanimated) pluginLines.push(`    'react-native-reanimated/plugin',`);

  const preset = nw
    ? `presets: [['babel-preset-expo', { jsxImportSource: 'nativewind' }]],`
    : `presets: ['babel-preset-expo'],`;

  const pluginsPart =
    pluginLines.length > 0
      ? `\n    plugins: [\n${pluginLines.join("\n")}\n    ],`
      : "";

  return `module.exports = function (api) {
  api.cache(true);
  return {
    ${preset}${pluginsPart}
  };
};
`;
}
