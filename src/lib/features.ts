/**
 * Feature switches. Flip a flag to bring a feature back online —
 * the underlying components and routes are kept intact.
 */
export const features = {
  /** Joshi's AI chat (/joshis-ai page + /api/query endpoint). */
  aiChat: false,
} as const;
