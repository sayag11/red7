import react from '@vitejs/plugin-react';
import {defineConfig, transformWithEsbuild} from 'vite';

export default defineConfig({
	plugins: [
		{
			name: 'treat-js-files-as-jsx',
			async transform(code, id) {
				if (!id.match(/src\/.*\.js$/))  return null;

				// Use the exposed transform from vite, instead of directly
				// transforming with esbuild
				return transformWithEsbuild(code, id, {
					loader: 'jsx',
					jsx: 'automatic',
				});
			},
		},
		react({
			babel: {
				plugins: [
					[
						'babel-plugin-styled-components',
						{
							displayName: true,
							fileName: false
						}
					]
				]
			}
		})
	],

	optimizeDeps: {
		force: true,
		esbuildOptions: {
			loader: {
				'.js': 'jsx',
			},
		},
		include: ['linked-dep']
	},
	build: {
		commonjsOptions: {transformMixedEsModules: true} // Change
	},
	// Pinned client port so red7 can run alongside the other Vite apps in the
	// workspace (default :5173 is shared). The Socket.IO server stays on :3000
	// (hardcoded in src/connection/socket.js). Mapped to red7.local by dev-hub.
	// Only auto-open the .local hostname when launched from the dev-hub (which sets
	// DEV_HUB=1 and guarantees the proxy is up). A bare `npm run dev` opens nothing.
	server: {port: 5175, open: process.env.DEV_HUB ? 'http://red7.local' : false},
	test: {
		globals: true,
		environment: 'jsdom',
		setupFiles: './src/setupTests.js',
		// node_modules.bak is a stray local backup dir (untracked, not real
		// node_modules) — vitest's default exclude only matches `node_modules`
		// exactly, so without this it picks up test fixtures inside it and
		// reports spurious failures unrelated to this project's own tests.
		exclude: ['**/node_modules/**', '**/node_modules.bak/**', '**/dist/**'],
	}
});