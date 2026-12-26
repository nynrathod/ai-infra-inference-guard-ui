import type { Config } from "tailwindcss";

export default {
	content: ["./index.html", "./src/**/*.{ts,tsx}"],
	darkMode: "class",
	theme: {
		extend: {
			colors: {
				bg: "var(--c-bg)",
				card: "var(--c-card)",
				fg: "var(--c-fg)",
				mut: "var(--c-mut)",
				line: "var(--c-line)",
				hoverbg: "var(--c-hover)",
				offfg: "var(--c-off-fg)",
				skeleton: "var(--c-skeleton)",
				pri: {
					DEFAULT: "var(--c-pri)",
					hover: "var(--c-pri-hover)",
					active: "var(--c-pri-active)",
					contrast: "var(--c-onpri)",
				},
				ok: "var(--c-ok)",
				bad: "var(--c-bad)",
				alt: "var(--c-alt)",
				warn: "var(--c-warn)",
			},
			fontFamily: {
				sans: ["Inter", "system-ui", "sans-serif"],
				mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
			},
			borderRadius: {
				DEFAULT: "8px",
				card: "12px",
				// Small radii are pinned in px: the root element sets a 14px base
				// font size (rem), so Tailwind's rem-based defaults would shrink
				// (md 6px -> 5.25px, lg 8px -> 7px, xl 12px -> 10.5px). Pinning
				// keeps every corner the intended size.
				md: "6px",
				lg: "8px",
				xl: "12px",
			},
			minWidth: {
				kpi: "150px",
				panel: "300px",
			},
			minHeight: {
				btn: "44px",
			},
			fontSize: {
				kpi: ["28px", { lineHeight: "1.2", fontWeight: "500" }],
			},
		},
	},
	plugins: [],
} satisfies Config;
