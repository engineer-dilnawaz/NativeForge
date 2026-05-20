export function buildEslintConfig(): string {
  return `const base = require('eslint-config-expo/flat');
module.exports = base.default ?? base;
`;
}
