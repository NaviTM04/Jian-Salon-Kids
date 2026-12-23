import { defineConfig } from 'vite';

// «npm run dev:movil» abre el proyecto a la red local; el resto de comandos solo atienden a esta computadora.
const openToNetwork = process.argv.includes('--host');

export default defineConfig({
  server: {
    fs: {
      deny: [
        // Valores de Vite: esta lista los reemplaza, así que se repiten.
        '.env', '.env.*', '*.{crt,pem}', '**/.git/**',
        'launch.json', 'PENDIENTES.md',
        ...(openToNetwork ? ['**/propuestas/**', '**/originales/**'] : []),
      ],
    },
  },
});
