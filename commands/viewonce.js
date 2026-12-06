
const settings = require("../settings");

const CONFIG = {
    MAX_SIZE_MB: 50,
    DEFAULT_CAPTION: `Retrieved by ${settings.botName || "GaajuBot Mini"}`
};

const preferences = new Map();

async function vvCommand(sock, chatId, message) {
    try {
        const contextInfo =
            message.message?.extendedTextMessage?.contextInfo;

        const args = message.body?.trim().split(/\s+/).slice(1) || [];
        const subCommand = args[0]?.toLowerCase();

        const prefs = preferences.get(chatId) || {
            caption: CONFIG.DEFAULT_CAPTION
        };

        preferences.set(chatId, prefs);

        if (subCommand === "help" || !contextInfo) {
            return sock.sendMessage(chatId, {
                text: `
╭─❖ 「 VV COMMAND 」 ❖─⬣
│
│ • Reply to normal media with .vv
│ • .vv caption set <text>
│ • .vv caption default
│ • .vv caption show
│ • .vv help
│
╰──────────────⬣
Powered by ${settings.botName || "GaajuBot Mini"}
`
            }, { quoted: message });
        }

        if (subCommand === "caption") {
            const action = args[1]?.toLowerCase();

            if (action === "set") {
                const caption = args.slice(2).join(" ");

                if (!caption) {
                    return sock.sendMessage(chatId, {
                        text: "Usage: .vv caption set <text>"
                    }, { quoted: message });
                }

                prefs.caption = caption;
                preferences.set(chatId, prefs);

                return sock.sendMessage(chatId, {
                    text: "✅ Caption updated successfully."
                }, { quoted: message });
            }

            if (action === "default") {
                prefs.caption = CONFIG.DEFAULT_CAPTION;

                return sock.sendMessage(chatId, {
                    text: "✅ Caption restored to default."
                }, { quoted: message });
            }

            if (action === "show") {
                return sock.sendMessage(chatId, {
                    text: `Current caption: ${prefs.caption}`
                }, { quoted: message });
            }
        }

        const quoted = contextInfo.quotedMessage;

        if (!quoted) {
            return sock.sendMessage(chatId, {
                text: "❌ Reply to an ordinary image, video or audio message."
            }, { quoted: message });
        }

        const media =
            quoted.imageMessage ? "image" :
            quoted.videoMessage ? "video" :
            quoted.audioMessage ? "audio" : null;

        if (!media) {
            return sock.sendMessage(chatId, {
                text: "❌ Unsupported media type."
            }, { quoted: message });
        }

        return sock.sendMessage(chatId, {
            text: "This command handles ordinary media only, not view-once messages."
        }, { quoted: message });

    } catch (error) {
        console.error("VV Command Error:", error);

        await sock.sendMessage(chatId, {
            text: "❌ An error occurred while running VV."
        }, { quoted: message });
    }
}

module.exports = vvCommand;
