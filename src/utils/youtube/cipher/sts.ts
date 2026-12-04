import type { StsRequest, StsResponse } from "#kiyomi/types";
import { fetchPlayer, getPlayerScript, logs, stsCache } from "#kiyomi/utils";
import { DiscordWebhook } from "../../discord-webhook";

function normalizePlayerUrl(playerUrl: string): string {
	try {
		return getPlayerScript(playerUrl).toUrl();
	} catch {
		if (playerUrl.startsWith("http")) {
			return playerUrl;
		}
		return `https://www.youtube.com${playerUrl}`;
	}
}

export async function getSts(
	request: StsRequest,
): Promise<StsResponse & { cacheHit?: boolean }> {
	const { player_url } = request;
	const cacheKey = normalizePlayerUrl(player_url);

	const cachedSts = stsCache.get(cacheKey);
	if (cachedSts) {
		logs(
			"info",
			`Extracted STS (${cachedSts}) from cache for player: ${player_url}`,
		);
		void DiscordWebhook.log({
						service: "YouTube",
						action: "STS Extraction",
						status: "success",
						details:`SExtracted STS (${cachedSts}) from cache for player: ${player_url}`
		});
		return { sts: cachedSts, cacheHit: true };
	}

	const playerContent = await fetchPlayer(player_url);

	const stsPattern = /(signatureTimestamp|sts):(\d+)/;
	const match = playerContent.match(stsPattern);

	if (match?.[2]) {
		const sts = match[2];
		stsCache.set(cacheKey, sts);
		const resolvedPlayer = getPlayerScript(player_url);
		logs(
			"info",
			`Extracted STS (${sts}) from player script: ${resolvedPlayer.toUrl()} [variant: ${resolvedPlayer.variant}]`,
		);
		void DiscordWebhook.log({
						service: "YouTube",
						action: "STS Extraction",
						status: "success",
						details:`Successfully extracted STS for player: ${resolvedPlayer.toUrl()} [variant: ${resolvedPlayer.variant}]`
		});
		return { sts, cacheHit: false };
	} else {
		throw new Error("Timestamp not found in player script");
	}
}
