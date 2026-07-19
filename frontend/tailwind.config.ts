import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}", "./components/**/*.{js,ts,jsx,tsx,mdx}", "./lib/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#101418",
        paper: "#f7f5ef",
        signal: "#146c6c",
        coral: "#d85f45",
        saffron: "#d69a24"
      },
      boxShadow: {
        panel: "0 18px 50px rgba(16, 20, 24, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;

