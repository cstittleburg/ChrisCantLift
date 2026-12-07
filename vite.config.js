import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    // Data and logic tests run in plain Node. Component tests opt in to a
    // browser-like DOM with a `// @vitest-environment jsdom` comment at the top.
    environment: 'node',
    include: ['tests/**/*.test.{js,jsx}'],
  },
})
