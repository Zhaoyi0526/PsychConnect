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
        'grid-pattern': "linear-gradient(to right, #2C967810 1px, transparent 1px), linear-gradient(to bottom, #2C967810 1px, transparent 1px)",
      },
      colors: {
        // PsyArcana teal theme colors
        background: "#F5F4F7",    // Page & sidebar background
        foreground: "#FFFFFF",    // Cards & panels background
        text:       "#1A1A1D",    // Body copy & headings
        
        primary: {
          DEFAULT: "#2C9678",     // Buttons, headings accents
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#1E6C59",     // Hover state, active states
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
          DEFAULT: "#F5F4F7",
          foreground: "#71717A",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "#E5E5E2",
        input: "#F5F4F7",
        ring: "#2C9678",
        chart: {
          "1": "#2C9678",
          "2": "#1E6C59",
          "3": "#4E6326",
          "4": "#78311433",
          "5": "#6B8D57",
        },
        sidebar: {
          DEFAULT: "#F5F4F7",
          foreground: "#1A1A1D",
          primary: "#2C9678",
          "primary-foreground": "#FFFFFF",
          accent: "#4E6326",
          "accent-foreground": "#FFFFFF",
          border: "#E5E5E2",
          ring: "#2C9678",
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
        "pulse-slow": {
          '0%, 100%': { opacity: '0.2' },
          '50%': { opacity: '0.6' },
        },
        "float": {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-slow": "pulse-slow 4s ease-in-out infinite",
        "float": "float 6s ease-in-out infinite",
      },
      width: {
        'sidebar-collapsed': '4rem',    // 48px
        'sidebar-expanded': '14rem',    // 224px
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
