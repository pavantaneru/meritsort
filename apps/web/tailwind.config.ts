import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-outfit)"]
      },
      colors: {
        mist: {
          50: "#f7fafc",
          100: "#eef4f7",
          500: "#7fa0b3",
          700: "#345062",
          900: "#0f2332"
        }
      },
      backgroundImage: {
        "hero-glow":
          "radial-gradient(circle at top left, rgba(255,255,255,0.95), rgba(217,240,255,0.42) 28%, transparent 56%), radial-gradient(circle at 80% 0%, rgba(113,199,255,0.24), transparent 34%), linear-gradient(135deg, #f5fbff 0%, #d9ebf6 44%, #f6ede4 100%)"
      }
    }
  },
  plugins: []
};

export default config;
