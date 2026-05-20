/**
 * Site & brand configuration — edit here before deploy.
 * Brand color drives primary, accent, and focus ring across the app.
 */
export const brand = {
  /**
   * Your brand hex — change before deploy.
   * Drives accent, links, focus ring, and primary actions (light mode).
   */
  color: "#18181b",
  colorForegroundLight: "#fafafa",
  colorForegroundDark: "#09090b",
} as const;

export const owner = {
  name: "Dilnawaz Khan",
  github: "https://github.com/engineer-dilnawaz",
  email: "mailto:dilnawaz.khan.engineer@gmail.com",
  linkedin: "https://www.linkedin.com/in/dilnawazkhan1996",
} as const;

export const site = {
  name: "NativeForge",
  tagline: "Expo & React Native project generator",
} as const;
