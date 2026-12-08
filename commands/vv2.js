
'use strict';

const viewonceManager = require('../lib/viewonceManager');

async function vv2Command(sock, chatId, message) {
    try {
        const context =
            message?.message?.extendedTextMessage?.contextInfo ||
            message?.message?.imageMessage?.contextInfo ||
            message?.message?.videoMessage?.contextInfo ||
            message?.message?.audioMessage?.contextInfo ||
            message?.message?.documentMessage?.contextInfo;

        if (!context?.stanzaId) {
            await sock.sendMessage(
                chatId,
                {
                    text: 'Reply directly to a ViewOnce message with .vv2.'
                },
                { quoted: message }
            );
            return;
        }

        const selfJid = viewonceManager.getSelfJid(sock);

        if (!selfJid) {
            await sock.sendMessage(
                chatId,
                { text: '❌ Could not identify the bot WhatsApp account.' },
                { quoted: message }
            );
            return;
        }

        const sent = await viewonceManager.sendCached(
            sock,
            selfJid,
            chatId,
            message,
            { silentOnError: true }
        );

        if (!sent) {
            await sock.sendMessage(
                chatId,
                {
                    text:
                        '❌ No cached ViewOnce media was found.\n\n' +
                        'The original media must be received after the cache fix is installed.'
                },
                { quoted: message }
            );
        }
    } catch (error) {
        console.error('[VV2] Cached retrieval failed:', error);

        await sock.sendMessage(
            chatId,
            {
                text: '❌ Failed to send the ViewOnce media to your bot DM.'
            },
            { quoted: message }
        );
    }
}

module.exports = vv2Command;
