import type { ResolveUrlRequest, ResolveUrlResponse } from "#kiyomi/types";
import { getPlayerScript, getSolvers, logs } from "#kiyomi/utils";
import { DiscordWebhook } from "../../discord-webhook";

export async function resolveUrl(
	request: ResolveUrlRequest,
): Promise<ResolveUrlResponse> {
	const {
		stream_url,
		player_url,
		encrypted_signature,
		signature_key,
		n_param: nParamFromRequest,
	} = request;

	const solvers = await getSolvers(player_url);

	if (!solvers) {
		throw new Error("Failed to generate solvers from player script");
	}

	const url = new URL(stream_url);

	if (encrypted_signature) {
		if (!solvers.sig) {
			throw new Error("No signature solver found for this player");
		}
		const decryptedSig = solvers.sig(encrypted_signature);
		const sigKey = signature_key || url.searchParams.get("sp") || "sig";
		url.searchParams.set(sigKey, decryptedSig);
		url.searchParams.delete("s");
	}

	let nParam = nParamFromRequest || null;
	if (!nParam) {
		nParam = url.searchParams.get("n");
	}

	if (solvers.n && nParam) {
		const decryptedN = solvers.n(nParam);
		url.searchParams.set("n", decryptedN);
	}

	const resolvedPlayer = getPlayerScript(player_url);
	logs(
		"info",
		`Resolved YouTube stream URL via player: ${resolvedPlayer.toUrl()} [variant: ${resolvedPlayer.variant}]`,
	);
	void DiscordWebhook.log({
    service: "YouTube",
    action: "Déchiffrement de l'URL",
    status: "success",
    details: "URL résolue avec succès via le player : " + resolvedPlayer.toUrl() + " [variant: " + resolvedPlayer.variant + "]"
   });

	const response: ResolveUrlResponse = {
		resolved_url: url.toString(),
	};

	return response;
}
