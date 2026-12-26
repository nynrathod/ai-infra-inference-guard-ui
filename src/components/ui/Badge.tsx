import type { ReactNode } from "react";

type Tone = "fg" | "ok" | "bad" | "alt" | "mut" | "warn";

const toneClass: Record<Tone, string> = {
	fg: "text-fg",
	ok: "text-ok",
	bad: "text-bad",
	alt: "text-alt",
	mut: "text-mut",
	warn: "text-warn",
};

interface BadgeProps {
	tone?: Tone;
	/** Monospace rendering for metric chips (12px/500 instead of 13px/600). */
	mono?: boolean;
	/** "current" outlines in the tone color (state pill); "line" uses the neutral hairline. */
	outline?: "current" | "line";
	children: ReactNode;
}

export function Badge({
	tone = "fg",
	mono,
	outline = "current",
	children,
}: BadgeProps) {
	const border = outline === "line" ? "border-line" : "border-current";
	const size = mono
		? "font-mono text-xs font-medium px-2.5"
		: "text-[13px] font-semibold px-3";
	return (
		<span
			className={`inline-flex items-center whitespace-nowrap rounded-full border py-[3px] ${border} ${size} ${toneClass[tone]}`}>
			{children}
		</span>
	);
}
