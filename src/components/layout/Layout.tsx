import { useState, type ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { apiBaseUrl, routes } from "../../config";
import { useApp } from "../../store/AppStore";
import { SessionTimer } from "../SessionTimer";
import { StatePill } from "../StatePill";
import { Alert } from "../ui/Alert";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Input } from "../ui/Input";

type HeaderVariant = "console" | "playground";

function Header({ variant }: { variant: HeaderVariant }) {
	const { state, toggleTheme } = useApp();
	const model = state.overview?.demo.model ?? "simulated model";
	const pill = state.overview ? (
		<StatePill
			text={state.overview.state.text}
			stale={state.overview.state.stale}
			saturated={state.overview.state.saturated}
		/>
	) : null;

	return (
		<header className="flex flex-wrap items-center gap-4">
			<div className="text-[17px] font-bold text-fg">Inference Guard</div>
			<nav className="mr-auto flex gap-4">
				<NavLink
					to={routes.console}
					className={({ isActive }) =>
						isActive ? "font-semibold text-fg" : "text-mut"
					}>
					Console
				</NavLink>
				<NavLink
					to={routes.playground}
					className={({ isActive }) =>
						isActive ? "font-semibold text-fg" : "text-mut"
					}>
					Playground
				</NavLink>
			</nav>
			<span
				className="text-xs text-mut"
				title="Every number in this UI comes from the live gateway over HTTP">
				{apiBaseUrl ? "Live sandbox" : "Gateway (same origin)"} ·{" "}
				{model}
			</span>
			{variant === "console" ? (
				<>
					{pill}
					{state.session ? (
						<SessionTimer expiresAt={state.session.expiresAt} />
					) : null}
					<Button onClick={toggleTheme}>Light / dark</Button>
				</>
			) : null}
		</header>
	);
}

interface LayoutProps {
	variant?: HeaderVariant;
	children: ReactNode;
}

/**
 * Blocks the page behind a friendly notice when minting cannot proceed
 * (PIN protected, throttled, offline). PIN entry retries the mint.
 */
function ConnectGate() {
	const { state, connect } = useApp();
	const [pin, setPin] = useState("");

	if (state.status !== "blocked") {
		return null;
	}

	return (
		<Card className="border-line">
			<Alert tone="bad" title="Sandbox key unavailable">
				<p>{state.sessionNotice}</p>
			</Alert>
			<form
				className="mt-3 flex flex-wrap items-center gap-3"
				onSubmit={(event) => {
					event.preventDefault();
					connect(pin);
				}}>
				<Input
					type="password"
					id="sandbox-pin"
					aria-label="Sandbox PIN"
					placeholder="Sandbox PIN (if this deployment uses one)"
					value={pin}
					onChange={(event) => setPin(event.target.value)}
					className="w-72 max-w-full"
				/>
				<Button type="submit" variant="primary">
					Connect
				</Button>
			</form>
		</Card>
	);
}

export function Layout({ variant = "console", children }: LayoutProps) {
	const { state } = useApp();
	return (
		<div className="min-h-screen px-4 pb-8 pt-5">
			<div className="mx-auto flex w-full max-w-[1120px] flex-col gap-4">
				<Header variant={variant} />
				{variant === "console" && state.overviewError ? (
					<Alert tone="bad" title="Snapshot unavailable">
						{state.overviewError}
					</Alert>
				) : null}
				<ConnectGate />
				<main className="flex flex-col gap-4">{children}</main>
			</div>
		</div>
	);
}
