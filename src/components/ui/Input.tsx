import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
	/** Field label; omit for bare inputs labelled via aria-label. */
	label?: string;
	id?: string;
}

const field =
	"w-full min-h-btn rounded border border-line bg-card px-3 py-3 font-sans text-sm text-fg transition-colors " +
	"placeholder:text-mut hover:border-mut " +
	"focus-visible:border-pri focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pri " +
	"disabled:cursor-not-allowed disabled:opacity-60";

export function Input({ label, id, className = "", ...rest }: InputProps) {
	if (!label) {
		return <input id={id} className={`${field} ${className}`} {...rest} />;
	}
	return (
		<div className="flex flex-col gap-3">
			<label htmlFor={id} className="text-sm text-fg">
				{label}
			</label>
			<input id={id} className={`${field} ${className}`} {...rest} />
		</div>
	);
}
