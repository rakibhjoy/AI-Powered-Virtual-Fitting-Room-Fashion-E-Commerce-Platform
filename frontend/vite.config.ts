/// <reference types="vitest" />
import fs from "node:fs";
import path from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const certKeyPath = path.resolve(__dirname, "certs/local.key");
const certCrtPath = path.resolve(__dirname, "certs/local.crt");
const hasLocalCert = fs.existsSync(certKeyPath) && fs.existsSync(certCrtPath);

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    https: hasLocalCert
      ? {
          key: fs.readFileSync(certKeyPath),
          cert: fs.readFileSync(certCrtPath),
        }
      : undefined,
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8002",
        changeOrigin: true,
      },
      "/media/": {
        target: "http://127.0.0.1:8002",
        changeOrigin: true,
      },
      "/ai": {
        target: "http://127.0.0.1:8001",
        changeOrigin: true,
        ws: true,
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./tests/setup.ts",
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
