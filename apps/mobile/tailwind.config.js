/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.tsx",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#0A0A0A",
        foreground: "#FFFFFF",
        card: "#1A1A1A",
        'card-foreground': "#FFFFFF",
        popover: "#1A1A1A",
        'popover-foreground': "#FFFFFF",
        primary: "#D1E231",
        'primary-foreground': "#0A0A0A",
        secondary: "#2A2A2A",
        'secondary-foreground': "#FFFFFF",
        muted: "#2A2A2A",
        'muted-foreground': "#A3A3A3",
        accent: "#D1E231",
        'accent-foreground': "#0A0A0A",
        destructive: "#EF4444",
        'destructive-foreground': "#FFFFFF",
        border: "#2A2A2A",
        input: "#2A2A2A",
        ring: "#D1E231",
        cueroom: {
          lime: "#D1E231",
          dark: "#0A0A0A", 
          gray: "#1A1A1A",
        },
      },
      fontFamily: {
        sans: ["System"],
        mono: ["Menlo", "monospace"],
      },
    },
  },
  plugins: [],
};
