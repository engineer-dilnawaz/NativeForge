export type GeneratedFile =
  | { path: string; kind: "text"; content: string }
  | { path: string; kind: "binary"; content: Buffer };
