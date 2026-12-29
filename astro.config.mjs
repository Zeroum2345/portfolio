import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://zeroum2345.github.io',
  base: '/portfolio',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  i18n: { defaultLocale: 'en', locales: ['en', 'pt'] },
});
