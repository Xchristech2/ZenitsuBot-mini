
'use strict';

const viewonceManager = require('../lib/viewonceManager');

async function viewonceCommand(sock, chatId, message) {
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
                    text: 'Reply directly to a ViewOnce photo, video, audio or document with .vv.'
                },
                { quoted: message }
            );
            return;
        }

        const sent = await viewonceManager.sendCached(
            sock,
            chatId,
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
                        'The media must have been received after the cache fix was installed. ' +
                        'Reply to the original ViewOnce message and try .vv again.'
                },
                { quoted: message }
            );
        }
    } catch (error) {
        console.error('[VV] Cached retrieval failed:', error);

        await sock.sendMessage(
            chatId,
            {
                text: '❌ Failed to retrieve the cached ViewOnce media. Check the bot logs.'
            },
            { quoted: message }
        );
    }
}

module.exports = viewonceCommand;
