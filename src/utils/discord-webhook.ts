import { Configuration } from "#kiyomi/config";

type RegenStatus = "success" | "failed";

interface RegenLog {
    service: "Spotify" | "Deezer" | "YouTube";
    action: string;
    status: RegenStatus;
    details?: string;
}

export class DiscordWebhook {
    static async log(data: RegenLog): Promise<void> {
        if (!Configuration.discord?.enabled) return;

        const webhookUrl = Configuration.discord.webhooks;

        if (!webhookUrl) {
            console.warn("[DiscordWebhook] Webhook URL not configured.");
            return;
        }

        try {
            const success = data.status === "success";

            const response = await fetch(webhookUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: "Lavatool Logger",
                    embeds: [{
                        title: `${success ? "♻️" : "⚠️"} ${data.service} - ${data.action}`,
                        description: data.details ?? "No details.",
                        color: success ? 0x57F287 : 0xED4245,
                        fields: [
                            {
                                name: "Service",
                                value: data.service,
                                inline: true
                            },
                            {
                                name: "Status",
                                value: success ? "Success" : "Failure",
                                inline: true
                            }
                        ],
                        footer: {
                            text: "Lavatool • System Logger"
                        },
                        timestamp: new Date().toISOString()
                    }],
                    allowed_mentions: { parse: [] }
                }),
                signal: AbortSignal.timeout(10000)
            });

            if (!response.ok) {
                console.error(`[DiscordWebhook] HTTP ${response.status}: ${await response.text()}`);
            }
        } catch (error) {
            console.error(
                "[DiscordWebhook] Erreur :",
                error instanceof Error ? error.message : error
            );
        }
    }
}
