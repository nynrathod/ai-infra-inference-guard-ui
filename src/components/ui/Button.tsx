import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "default";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: Variant;
	/** Shows the working label (e.g. "Sending…") in the disabled style. */
	working?: boolean;
	children: ReactNode;
}

export function Button({
	variant = "default",
	working,
	children,
	className = "",
	disabled,
	type = "button",
	...rest
}: ButtonProps) {
	const base =
		"inline-flex cursor-pointer min-h-btn items-center justify-center rounded border px-4 py-2 text-sm font-semibold transition-colors duration-150 " +
		"focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri " +
		"active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100";

	const styles =
		variant === "primary"
			? "border-pri text-white bg-pri text-pri-contrast hover:bg-pri-hover hover:border-pri-hover " +
				"active:bg-pri-active active:border-pri-active hover:active:bg-pri-active hover:active:border-pri-active " +
				"disabled:bg-skeleton disabled:border-skeleton disabled:text-offfg"
			: "border-line bg-card text-fg hover:border-pri active:border-pri hover:active:border-pri " +
				"disabled:bg-skeleton disabled:border-skeleton disabled:text-offfg";

	return (
		<button
			type={type}
			className={`${base} ${styles} ${className}`}
			disabled={disabled || working}
			{...rest}>
			{children}
		</button>
	);
}
