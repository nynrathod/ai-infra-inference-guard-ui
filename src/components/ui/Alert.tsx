import type { ReactNode } from "react";

type Tone = "bad" | "alt" | "warn";

interface AlertProps {
	tone?: Tone;
	title: string;
	/** Optional second line, e.g. remediation guidance. */
	children?: ReactNode;
}

export function Alert({ tone = "bad", title, children }: AlertProps) {
	const accent =
		tone === "bad"
			? "text-bad"
			: tone === "warn"
				? "text-warn"
				: "text-alt";
	return (
		<div className="flex flex-col gap-1" role="alert">
			<strong className={`text-sm font-semibold ${accent}`}>
				{title}
			</strong>
			{children ? (
				<div className="text-sm text-mut">{children}</div>
			) : null}
		</div>
	);
}
