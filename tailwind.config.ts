import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ink: "color-mix(in srgb, var(--ink) calc(<alpha-value> * 100%), transparent)", soft: "color-mix(in srgb, var(--soft) calc(<alpha-value> * 100%), transparent)", rule: "color-mix(in srgb, var(--rule) calc(<alpha-value> * 100%), transparent)", link: "color-mix(in srgb, var(--link) calc(<alpha-value> * 100%), transparent)", night: "#1d1420", milk: "#f7f2ec", pink: "#f0bfcf", rose: "#96305a", violet: "#5a209f", iris: "#8f45e2", sand: "#f1e7d6" },
      fontFamily: {"sans":["Onest Variable","system-ui","sans-serif"]},
    },
  },
  plugins: [],
} satisfies Config;
