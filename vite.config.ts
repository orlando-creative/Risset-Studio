import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'copy-static-site-resources',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const folders = ['assets', 'css', 'config', 'supabase'];
          for (const folder of folders) {
            const src = path.resolve(__dirname, folder);
            const dest = path.resolve(distDir, folder);
            if (fs.existsSync(distDir) && fs.existsSync(src)) {
              fs.cpSync(src, dest, { recursive: true, force: true });
            }
          }
          const files = ['robots.txt', 'sitemap.xml', 'vercel.json'];
          for (const file of files) {
            const src = path.resolve(__dirname, file);
            const dest = path.resolve(distDir, file);
            if (fs.existsSync(distDir) && fs.existsSync(src)) {
              fs.cpSync(src, dest, { force: true });
            }
          }
        },
      },
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
          }
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, 'index.html'),
          servicios: path.resolve(__dirname, 'servicios.html'),
          portafolio: path.resolve(__dirname, 'portafolio.html'),
          nosotros: path.resolve(__dirname, 'nosotros.html'),
          contacto: path.resolve(__dirname, 'contacto.html'),
          sportsys: path.resolve(__dirname, 'proyectos/sportsys.html'),
          sistemaReserva: path.resolve(__dirname, 'proyectos/sistema-reserva.html'),
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
