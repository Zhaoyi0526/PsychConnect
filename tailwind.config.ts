import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    fontFamily: {
      sans: ['"Brandon Grotesque"', 'sans-serif'],
    },
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      backgroundImage: {
        'neural-mesh-inv': "url('/assets/neural-mesh-inverted.svg')",
      },
      colors: {
        // New inverted organic neural mesh theme colors
        background: "#E5E5E2",    // Page & sidebar background
        foreground: "#FFFFFF",    // Cards & panels background
        text:       "#1A1A1D",    // Body copy & headings
        
        primary: {
          DEFAULT: "#1F4F00",     // Buttons, headings accents
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#783114",     // Borders, highlights
          foreground: "#FFFFFF",
        },
        accent: {
          DEFAULT: "#4E6326",     // Progress bars, tags
          foreground: "#FFFFFF",
        },
        
        // Keep compatibility with existing components
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#1A1A1D",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#1A1A1D",
        },
        muted: {
          DEFAULT: "#F3F3F0",
          foreground: "#71717A",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "#783114",
        input: "#E5E5E2",
        ring: "#1F4F00",
        chart: {
          "1": "#1F4F00",
          "2": "#4E6326",
          "3": "#783114",
          "4": "#B8833A",
          "5": "#6B8D57",
        },
        sidebar: {
          DEFAULT: "#E5E5E2",
          foreground: "#1A1A1D",
          primary: "#1F4F00",
          "primary-foreground": "#FFFFFF",
          accent: "#4E6326",
          "accent-foreground": "#FFFFFF",
          border: "#783114",
          ring: "#1F4F00",
        },
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
