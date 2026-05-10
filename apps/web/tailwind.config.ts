import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        coral: "#ef4444",
        mango: "#f59e0b",
        mist: "#f1f5f9",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "ui-sans-serif", "system-ui"],
      },
      backgroundImage: {
        "mesh-glow": "radial-gradient(circle at 20% 20%, rgba(239,68,68,0.18), transparent 40%), radial-gradient(circle at 80% 0%, rgba(245,158,11,0.22), transparent 30%), linear-gradient(135deg, #fff7ed 0%, #f8fafc 100%)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(16px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        rise: "rise 0.65s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
