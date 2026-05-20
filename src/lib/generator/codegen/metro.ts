import type { GenerationConfig } from "../types";

export function buildMetroConfig(config: GenerationConfig): string {
  if (config.features.styling !== "nativewind") {
    return `const { getDefaultConfig } = require('expo/metro-config');

module.exports = getDefaultConfig(__dirname);
`;
  }
  return `const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const base = getDefaultConfig(__dirname);
module.exports = withNativeWind(base, { input: './global.css' });
`;
}
