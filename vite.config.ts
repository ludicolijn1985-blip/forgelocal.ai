import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    proxy: {
      '/api/groq': {
        target: 'https://api.groq.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/groq/, '/openai/v1/chat/completions'),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq, req) => {
            // Read the body to extract apiKey and forward as Authorization header
            let body = '';
            req.on('data', (chunk: Buffer) => { body += chunk.toString(); });
            req.on('end', () => {
              try {
                const parsed = JSON.parse(body);
                if (parsed.apiKey) {
                  proxyReq.setHeader('Authorization', `Bearer ${parsed.apiKey}`);
                  // Remove apiKey and provider from the forwarded body
                  const { apiKey: _ak, provider: _p, ...rest } = parsed;
                  void _ak; void _p;
                  const newBody = JSON.stringify(rest);
                  proxyReq.setHeader('Content-Length', Buffer.byteLength(newBody).toString());
                  proxyReq.write(newBody);
                  proxyReq.end();
                }
              } catch {
                // If parsing fails, let it pass through
              }
            });
          });
        },
      },
    },
  },
});
