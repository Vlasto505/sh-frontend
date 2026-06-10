import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

// The Laravel backend lives in the sibling `backend/` folder.
// Vite builds the compiled assets straight into its public/build directory.
const laravelPublic = '../backend/public';

export default defineConfig({
    plugins: [
        laravel({
            input: 'resources/js/app.ts',
            publicDirectory: laravelPublic,
            buildDirectory: 'build',
            hotFile: `${laravelPublic}/hot`,
            refresh: ['../backend/resources/views/**', '../backend/routes/**'],
        }),
        vue({
            template: {
                transformAssetUrls: {
                    base: null,
                    includeAbsolute: false,
                },
            },
        }),
    ],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./resources/js', import.meta.url)),
        },
    },
    build: {
        emptyOutDir: true,
    },
});
