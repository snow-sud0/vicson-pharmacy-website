import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { forest: { 900: "#0F3D2E", 600: "#1F8A5B", 300: "#A8E0C2", 100: "#E4F6EC" } } } },
  plugins: [],
} satisfies Config;
