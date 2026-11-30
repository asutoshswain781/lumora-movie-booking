import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { ink: "#090b10", panel: "#12151d", gold: "#e7b75a", muted: "#8e929d" }, fontFamily: { sans: ["var(--font-inter)", "sans-serif"] }, boxShadow: { glow: "0 0 35px rgba(231,183,90,.16)" } } },
  plugins: []
};
export default config;
