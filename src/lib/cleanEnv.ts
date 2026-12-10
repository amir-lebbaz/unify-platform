export const cleanEnv = (val?: string): string =>
  (val ?? "").replace(/^\uFEFF/, "").replace(/[^\x20-\x7E]/g, "").trim();
