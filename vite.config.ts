import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import devtoolsJson from 'vite-plugin-devtools-json';
import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    tailwindcss(),
    sveltekit({
      // Consult https://svelte.dev/docs/kit/integrations
      // for more information about preprocessors
      preprocess: vitePreprocess(),

      compilerOptions: {
        warningFilter: (warning) => warning.code !== 'state_referenced_locally',
        experimental: { async: true }
      },
      adapter: adapter(),
      csp: {
        directives: {
          'object-src': ['none'],
          'script-src': ['self', 'https://static.cloudflareinsights.com'],
          'frame-ancestors': ['self']
        }
      },
      experimental: { remoteFunctions: true }
    }),
    devtoolsJson()
  ]
});
