/**
 * @file tailwind.config.ts
 * @description Tailwind CSS configuration for Gemini Commander frontend.
 * @module tailwindConfig
 */

import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './context/**/*.{ts,tsx}'],
  theme: {
    extend: {}
  },
  plugins: []
};

export default config;
