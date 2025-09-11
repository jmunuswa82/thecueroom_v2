import baseConfig from "@thecueroom/config/tailwind";
import type { Config } from "tailwindcss";

export default {
  ...baseConfig,
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
} satisfies Config;
