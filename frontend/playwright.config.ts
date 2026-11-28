import { defineConfig } from '@playwright/test';
import { resolve } from 'node:path';
const python =
  process.env.CONSTRUCTSIM_PYTHON ||
  resolve(process.platform === 'win32' ? '../.venv/Scripts/python.exe' : '../.venv/bin/python');
const frontendPort = Number(process.env.CONSTRUCTSIM_E2E_FRONTEND_PORT || 4173);
const backendPort = Number(process.env.CONSTRUCTSIM_E2E_BACKEND_PORT || 8001);
if (
  [frontendPort, backendPort].some(
    (port) => !Number.isInteger(port) || port < 1024 || port > 65535,
  ) ||
  frontendPort === backendPort
)
  throw new Error('Los puertos E2E deben ser distintos y estar entre 1024 y 65535.');
export default defineConfig({
  testDir: './e2e',
  workers: 1,
  timeout: 60000,
  expect: { timeout: 15000 },
  use: {
    baseURL: `http://127.0.0.1:${frontendPort}`,
    browserName: 'chromium',
    trace: 'retain-on-failure',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  webServer: [
    {
      command: `"${python}" ../scripts/e2e_backend.py --port ${backendPort} --frontend-port ${frontendPort}`,
      url: `http://127.0.0.1:${backendPort}/health`,
      reuseExistingServer: false,
      timeout: 30000,
    },
    {
      command: `npm run dev -- --host 127.0.0.1 --port ${frontendPort} --strictPort`,
      url: `http://127.0.0.1:${frontendPort}`,
      reuseExistingServer: false,
      env: { VITE_API_BASE_URL: `http://127.0.0.1:${backendPort}/api/v1` },
    },
  ],
});
