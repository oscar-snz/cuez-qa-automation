/**
 * Central place for environment values. Everything can be overridden with
 * environment variables, so the same suite can point at a local copy of
 * Restful Booker Platform instead of the shared public demo.
 */
export const env = {
  baseURL: process.env.BASE_URL ?? 'https://automationintesting.online',
  // Public demo credentials published on the site itself (not a secret).
  adminUser: process.env.ADMIN_USER ?? 'admin',
  adminPassword: process.env.ADMIN_PASSWORD ?? 'password',
} as const;
