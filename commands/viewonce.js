'use strict';

const { downloadContentFromMessage } = require('@qadeerxd/baileys');

async function streamToBuffer(stream) {
    const chunks = [];

    for await (const chunk of stream) {
        chunks.push(chunk);
    }

    return Buffer.concat(chunks);
}

async function viewonceCommand(sock, chatId, message) {
    try {
        const context =
            message.message?.extendedTextMessage?.contextInfo ||
            message.message?.imageMessage?.contextInfo ||
            message.message?.videoMessage?.contextInfo;

        const quoted = context?.quotedMessage;

        if (!quoted) {
            return sock.sendMessage(chatId, {
                text: '❌ Reply to a view-once photo or video with .vv.'
            }, { quoted: message });
        }

        const image = quoted.imageMessage;
        const video = quoted.videoMessage;

        const viewOnceImage =
            image?.viewOnce ||
            quoted.viewOnceMessage?.message?.imageMessage ||
            quoted.viewOnceMessageV2?.message?.imageMessage;

        const viewOnceVideo =
            video?.viewOnce ||
            quoted.viewOnceMessage?.message?.videoMessage ||
            quoted.viewOnceMessageV2?.message?.videoMessage;

        const media = viewOnceImage || viewOnceVideo;

        if (!media) {
            return sock.sendMessage(chatId, {
                text: '❌ The replied message is not a supported view-once photo or video.'
            }, { quoted: message });
        }

        const mediaType = viewOnceImage ? 'image' : 'video';

        await sock.sendMessage(chatId, {
            text: '⏳ Retrieving view-once media...'
        }, { quoted: message });

        const stream = await downloadContentFromMessage(media, mediaType, {}, { reuploadRequest: sock.updateMediaMessage });
        const buffer = await streamToBuffer(stream);

        if (!buffer || buffer.length === 0) {
            throw new Error('Downloaded media is empty.');
        }

        const maxSize = 50 * 1024 * 1024;

        if (buffer.length > maxSize) {
            return sock.sendMessage(chatId, {
                text: '❌ Media exceeds the 50 MB limit.'
            }, { quoted: message });
        }

        if (mediaType === 'image') {
            await sock.sendMessage(chatId, {
                image: buffer,
                mimetype: media.mimetype || 'image/jpeg',
                caption: media.caption || ''
            }, { quoted: message });
        } else {
            await sock.sendMessage(chatId, {
                video: buffer,
                mimetype: media.mimetype || 'video/mp4',
                caption: media.caption || ''
            }, { quoted: message });
        }

    } catch (error) {
        console.error('[VV] Error:', error);
        await sock.sendMessage(chatId, {
            text: '❌ Could not retrieve this view-once media. WhatsApp may not have included the required media data.'
        }, { quoted: message });
    }
}

module.exports = viewonceCommand;
