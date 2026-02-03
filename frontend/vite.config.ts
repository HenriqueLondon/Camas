import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ mode }) => ({
  server: {
    host: "localhost",  // Mudei para localhost apenas
    port: 3000,         // React em 3000
    proxy: {
      // Tudo que começar com /api vai para o Spring Boot
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      }
    }
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  // IMPORTANTE: Configuração de build para produção
  build: {
    outDir: '../src/main/resources/static',  // Build vai DIRETO para resources
    emptyOutDir: true,
    // Otimizações para app interno
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
        }
      }
    }
  },
}));