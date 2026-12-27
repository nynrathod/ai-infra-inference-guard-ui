/**
 * AppStore: the single source of truth for client state.
 *
 * It owns exactly three concerns — the ephemeral sandbox session, the
 * overview snapshot polled once per second, and the theme — and exposes a
 * small action surface. Pages read state via useApp(); nobody else talks to
 * the network layer directly except the playground's streaming call, which
 * is a long-lived request outside the polling lifecycle.
 *
 * Session lifecycle: keys are minted on load, kept in sessionStorage (wiped
 * when the tab closes, matching the server's own 30-minute wipe) and
 * silently re-minted when the server reports the key expired.
 */
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useReducer,
	useRef,
	type ReactNode,
} from "react";
import { pollIntervalMs, sessionStorageKey, themeStorageKey } from "../config";
import { ApiError } from "../lib/http";
import { createSession, fetchOverview } from "../services/gateway";
import { SandboxErrorCode, type Snapshot } from "../types/api";

export interface AppSession {
	token: string;
	/** Unix epoch milliseconds. */
	expiresAt: number;
}

type Theme = "light" | "dark";

/** 'connecting' = first mint in flight; 'blocked' = mint needs a PIN or is throttled. */
export type ConnectionStatus = "connecting" | "ready" | "blocked";

interface AppState {
	status: ConnectionStatus;
	session: AppSession | null;
	/** Shown when minting is blocked (PIN required / throttled / at capacity). */
	sessionNotice: string | null;
	overview: Snapshot | null;
	/** Transient poll failure, shown as a banner until the next success. */
	overviewError: string | null;
	theme: Theme;
}

type AppAction =
	| { type: "mint-started" }
	| { type: "mint-succeeded"; session: AppSession }
	| { type: "mint-blocked"; notice: string }
	| { type: "mint-failed"; notice: string }
	| { type: "session-expired" }
	| { type: "overview-succeeded"; snapshot: Snapshot }
	| { type: "overview-failed"; notice: string }
	| { type: "theme-changed"; theme: Theme };

const initialState: AppState = {
	status: "connecting",
	session: null,
	sessionNotice: null,
	overview: null,
	overviewError: null,
	theme: "light",
};

function reducer(state: AppState, action: AppAction): AppState {
	switch (action.type) {
		case "mint-started":
			return {
				...state,
				status: state.session ? state.status : "connecting",
			};
		case "mint-succeeded":
			return {
				...state,
				status: "ready",
				session: action.session,
				sessionNotice: null,
			};
		case "mint-blocked":
			// A pin-less mint that loses a race to a successful one (its 401
			// arrives late) must not block an already-live session.
			if (state.session) {
				return state;
			}
			return {
				...state,
				status: "blocked",
				sessionNotice: action.notice,
			};
		case "mint-failed":
			if (state.session) {
				return state;
			}
			return {
				...state,
				status: "blocked",
				sessionNotice: action.notice,
			};
		case "session-expired":
			return { ...state, session: null, overviewError: null };
		case "overview-succeeded":
			return { ...state, overview: action.snapshot, overviewError: null };
		case "overview-failed":
			return { ...state, overviewError: action.notice };
		case "theme-changed":
			return { ...state, theme: action.theme };
	}
}

/** Reads a persisted session; null when absent or already expired. */
function restoreSession(): AppSession | null {
	try {
		const raw = sessionStorage.getItem(sessionStorageKey);
		if (!raw) {
			return null;
		}
		const session = JSON.parse(raw) as AppSession;
		if (
			typeof session.token !== "string" ||
			typeof session.expiresAt !== "number"
		) {
			return null;
		}
		return session.expiresAt > Date.now() ? session : null;
	} catch {
		return null;
	}
}

function persistSession(session: AppSession | null): void {
	try {
		if (session) {
			sessionStorage.setItem(sessionStorageKey, JSON.stringify(session));
		} else {
			sessionStorage.removeItem(sessionStorageKey);
		}
	} catch {
		// Storage may be unavailable (private mode); the app still works.
	}
}

/** Initial theme: stored choice, else the OS preference, else light. */
function initialTheme(): Theme {
	try {
		const stored = localStorage.getItem(themeStorageKey);
		if (stored === "light" || stored === "dark") {
			return stored;
		}
	} catch {
		// Ignore storage failures and fall through to the OS preference.
	}
	return window.matchMedia?.("(prefers-color-scheme: dark)").matches
		? "dark"
		: "light";
}

interface AppContextValue {
	state: AppState;
	/** Re-attempt minting, optionally with the sandbox PIN. */
	connect: (pin?: string) => void;
	toggleTheme: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
	const [state, dispatch] = useReducer(reducer, initialState, (init) => {
		const session = restoreSession();
		const status: ConnectionStatus = session ? "ready" : "connecting";
		return {
			...init,
			status,
			session,
			theme: initialTheme(),
		};
	});

	// Persist the session whenever it changes (sessionStorage = wiped with
	// the tab, mirroring the server-side wipe semantics).
	useEffect(() => {
		persistSession(state.session);
	}, [state.session]);

	// Apply the theme class to the document root.
	useEffect(() => {
		document.documentElement.classList.toggle(
			"dark",
			state.theme === "dark",
		);
		try {
			localStorage.setItem(themeStorageKey, state.theme);
		} catch {
			// Theme persistence is best-effort.
		}
	}, [state.theme]);

	const toggleTheme = useCallback(() => {
		dispatch({
			type: "theme-changed",
			theme: state.theme === "dark" ? "light" : "dark",
		});
	}, [state.theme]);

	// One mint in flight at a time. The auto-mint effect below re-fires on
	// every status change, so without this guard a duplicate pin-less mint
	// would race the PIN entry and its late 401 would block the gate even
	// after a successful mint.
	const mintingRef = useRef(false);

	const mint = useCallback(async (pin?: string) => {
		if (mintingRef.current) {
			return;
		}
		mintingRef.current = true;
		dispatch({ type: "mint-started" });
		try {
			const session = await createSession(pin);
			dispatch({
				type: "mint-succeeded",
				session: {
					token: session.token,
					expiresAt: Date.parse(session.expires_at),
				},
			});
		} catch (err) {
			if (err instanceof ApiError) {
				if (
					err.code === SandboxErrorCode.PinRequired ||
					err.code === SandboxErrorCode.PinInvalid
				) {
					dispatch({ type: "mint-blocked", notice: err.message });
					return;
				}
				dispatch({ type: "mint-failed", notice: err.message });
				return;
			}
			dispatch({
				type: "mint-failed",
				notice: "Could not reach the gateway. Is the demo service awake?",
			});
		} finally {
			mintingRef.current = false;
		}
	}, []);

	// Mint whenever there is no live session, except while blocked: a
	// blocked mint (PIN required, throttled, sandbox full) needs explicit
	// user action rather than a retry loop.
	useEffect(() => {
		if (!state.session && state.status !== "blocked") {
			void mint();
		}
	}, [state.session, state.status, mint]);

	// Poll the overview while a session is live — but only as often as the
	// data actually moves. While anything changes (traffic running, limits
	// moving, counters ticking) the console is live at ~1 Hz; once the
	// snapshot is byte-identical tick after tick the poll backs off in steps
	// to 10 s. Any change — including the user pressing a traffic button,
	// which immediately moves the admitted/shed counters — snaps straight
	// back to 1 Hz, so the demo never feels stale, yet an idle, unwatched
	// console stops hammering the gateway forever.
	useEffect(() => {
		if (!state.session) {
			return;
		}
		const token = state.session.token;
		let cancelled = false;
		let quietTicks = 0;
		let lastDigest = "";
		let timer: number | undefined;

		const delayFor = (ticks: number) =>
			ticks <= 8
				? pollIntervalMs
				: ticks <= 16
					? pollIntervalMs * 2
					: ticks <= 24
						? pollIntervalMs * 4
						: pollIntervalMs * 10;

		const schedule = (ms: number) => {
			window.clearTimeout(timer);
			timer = window.setTimeout(() => void poll(), ms);
		};

		const poll = async () => {
			// Skip the request entirely while the tab is backgrounded; retry
			// later, and refresh the instant it becomes visible again.
			if (document.hidden) {
				schedule(pollIntervalMs);
				return;
			}
			const controller = new AbortController();
			try {
				const snapshot = await fetchOverview(token, controller.signal);
				if (cancelled) {
					return;
				}
				const digest = JSON.stringify(snapshot);
				if (digest === lastDigest) {
					quietTicks += 1;
				} else {
					quietTicks = 0;
				}
				lastDigest = digest;
				dispatch({ type: "overview-succeeded", snapshot });
				schedule(delayFor(quietTicks));
			} catch (err) {
				if (cancelled || (err as Error).name === "AbortError") {
					return;
				}
				if (err instanceof ApiError) {
					if (
						err.code === SandboxErrorCode.KeyExpired ||
						err.code === SandboxErrorCode.KeyMissing
					) {
						// The key died (the 30-minute wipe): drop it; the mint effect
						// above mints a fresh one and the poll restarts with it.
						dispatch({ type: "session-expired" });
						return;
					}
					dispatch({ type: "overview-failed", notice: err.message });
					schedule(pollIntervalMs);
					return;
				}
				dispatch({
					type: "overview-failed",
					notice: "Lost the gateway. The demo may be waking up from zero…",
				});
				schedule(pollIntervalMs);
			}
		};

		void poll();

		const onVisible = () => {
			if (!document.hidden && !cancelled) {
				schedule(pollIntervalMs);
				void poll();
			}
		};
		document.addEventListener("visibilitychange", onVisible);

		return () => {
			cancelled = true;
			window.clearTimeout(timer);
			document.removeEventListener("visibilitychange", onVisible);
		};
	}, [state.session, mint]);

	const value = useMemo<AppContextValue>(
		() => ({
			state,
			connect: (pin?: string) => void mint(pin),
			toggleTheme,
		}),
		[state, mint, toggleTheme],
	);

	return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/** Reads the app store. Must be used inside <AppProvider>. */
export function useApp(): AppContextValue {
	const ctx = useContext(AppContext);
	if (!ctx) {
		throw new Error("useApp must be used within AppProvider");
	}
	return ctx;
}
