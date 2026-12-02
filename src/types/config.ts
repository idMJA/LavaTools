import type { KeyRotationConfig, LavalinkServerConfig } from "./lavalink";

type SpotifyFetchMethod = "api" | "browser";

/**
 * Spotify configuration settings.
 */
interface SpotifyConfig {
	enabled?: boolean;
	fetchMethod: SpotifyFetchMethod;
}

export type BotGuardExecutionMode = "auto" | "worker" | "vm" | "direct";

export type SupportedPlayerVariant =
	| "IAS"
	| "IAS_TCC"
	| "IAS_TCE"
	| "IAS_TCL"
	| "ES5"
	| "ES6"
	| "ES6_TCC"
	| "ES6_TCE"
	| "ES6_TCL"
	| "TV"
	| "TV_TCC"
	| "TV_TCE"
	| "TV_TCL"
	| "TV_ES6"
	| "TV_ES6_TCC"
	| "TV_ES6_TCE"
	| "TV_ES6_TCL"
	| "PHONE"
	| "PHONE_TCC"
	| "PHONE_TCE"
	| "PHONE_TCL"
	| "PLASMA_ES6"
	| "PLASMA_ES6_TCC"
	| "PLASMA_ES6_TCE"
	| "PLASMA_ES6_TCL"
	| "EMBED"
	| "EMBED_TCC"
	| "EMBED_TCE"
	| "EMBED_TCL"
	| "EMBED_ES6"
	| "EMBED_ES6_TCC"
	| "EMBED_ES6_TCE"
	| "EMBED_ES6_TCL"
	| "HOUSE"
	| "HOUSE_ES6";

export interface BotGuardConfig {
	/**
	 * Execution sandbox mode for running untrusted Google BotGuard VM scripts:
	 * - "auto": Intelligently selects "worker" thread pool when workers > 1, or "vm" sandbox.
	 * - "worker": Runs BotGuard in isolated worker threads with hardened node:vm (highest security and non-blocking).
	 * - "vm": In-process hardened node:vm with execution timeouts (memory-efficient, ideal for low-RAM containers).
	 * - "direct": Legacy execution using global eval/Function without sandboxing.
	 * Default: "auto"
	 */
	mode?: BotGuardExecutionMode;

	/**
	 * Hard execution timeout in milliseconds for BotGuard challenge evaluation.
	 * Prevents CPU freeze / DoS if an invalid challenge script is received.
	 * Default: 5000 (5 seconds)
	 */
	timeout?: number;

	/**
	 * Number of worker threads for BotGuard execution when running in "worker" mode.
	 * Default: 1
	 */
	workers?: number;

	/**
	 * Maximum queue size for concurrent BotGuard generation requests.
	 * Default: 32
	 */
	queueSize?: number;
}

/**
 * YouTube configuration settings.
 */
interface YouTubeConfig {
	enabled?: boolean;
	cipherEnabled?: boolean;
	botguardEnabled?: boolean;
	auth: string;
	overridePlayerVariant?: SupportedPlayerVariant | string | null;
	overridePlayerId?: string | null;
	botguard?: BotGuardConfig;
}


interface DiscordConfig {
    enabled?: boolean;
    webhooks?: string;
}

/**
 * Server configuration settings.
 */
interface ServerConfig {
	host: string;
	port?: number;
	browserPath?: string | null;
}

export type LogLevel = "error" | "warn" | "info" | "debug";

export interface FeaturesConfig {
	cipher?: boolean;
	botguard?: boolean;
	spotify?: boolean;
	rotation?: boolean;
}

export interface KiyomiConfiguration {
	server: ServerConfig;

	logging?: {
		level: LogLevel;
		toFile: boolean;
		filePath?: string;
	};

	enabled?: FeaturesConfig;

	discord?: DiscordConfig;

	spotify: SpotifyConfig;

	youtube: YouTubeConfig;

	rotation?: KeyRotationConfig;
	nodes?: LavalinkServerConfig[];
}
