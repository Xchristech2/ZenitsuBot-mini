
'use strict';

const { downloadMediaMessage } = require('@whiskeysockets/baileys');

const CACHE_TTL = 24 * 60 * 60 * 1000;
const MAX_CACHE_ITEMS = 100;
const MAX_MEDIA_SIZE = 50 * 1024 * 1024;

const socketCaches = new WeakMap();

function getCache(sock) {
    if (!socketCaches.has(sock)) {
        socketCaches.set(sock, new Map());
    }

    return socketCaches.get(sock);
}

function unwrapMessage(message) {
    let content = message?.message;

    if (!content) return null;

    // Unwrap ephemeral and ViewOnce message containers.
    for (let i = 0; i < 8; i++) {
        if (content.ephemeralMessage?.message) {
            content = content.ephemeralMessage.message;
            continue;
        }

        if (content.viewOnceMessage?.message) {
            content = content.viewOnceMessage.message;
            continue;
        }

        if (content.viewOnceMessageV2?.message) {
            content = content.viewOnceMessageV2.message;
            continue;
        }

        if (content.viewOnceMessageV2Extension?.message) {
            content = content.viewOnceMessageV2Extension.message;
            continue;
        }

        if (content.documentWithCaptionMessage?.message) {
            content = content.documentWithCaptionMessage.message;
            continue;
        }

        break;
    }

    return content;
}

function getMediaInfo(message) {
    const content = unwrapMessage(message);

    if (!content) return null;

    if (content.imageMessage) {
        return {
            type: 'image',
            mimetype: content.imageMessage.mimetype || 'image/jpeg',
            caption: content.imageMessage.caption || ''
        };
    }

    if (content.videoMessage) {
        return {
            type: 'video',
            mimetype: content.videoMessage.mimetype || 'video/mp4',
            caption: content.videoMessage.caption || ''
        };
    }

    if (content.audioMessage) {
        return {
            type: 'audio',
            mimetype: content.audioMessage.mimetype || 'audio/mpeg',
            ptt: Boolean(content.audioMessage.ptt),
            caption: ''
        };
    }

    if (content.documentMessage) {
        return {
            type: 'document',
            mimetype: content.documentMessage.mimetype ||
                'application/octet-stream',
            fileName: content.documentMessage.fileName || 'viewonce-file',
            caption: content.documentMessage.caption || ''
        };
    }

    return null;
}

function isViewOnce(message) {
    const original = message?.message;

    if (!original) return false;

    return Boolean(
        original.viewOnceMessage ||
        original.viewOnceMessageV2 ||
        original.viewOnceMessageV2Extension ||
        original.ephemeralMessage?.message?.viewOnceMessage ||
        original.ephemeralMessage?.message?.viewOnceMessageV2 ||
        original.ephemeralMessage?.message?.viewOnceMessageV2Extension
    );
}

function cleanCache(cache) {
    const now = Date.now();

    for (const [id, item] of cache.entries()) {
        if (!item || now - item.timestamp > CACHE_TTL) {
            cache.delete(id);
        }
    }

    while (cache.size > MAX_CACHE_ITEMS) {
        const oldestKey = cache.keys().next().value;
        if (!oldestKey) break;
        cache.delete(oldestKey);
    }
}

async function cacheIncoming(sock, message) {
    try {
        if (!sock || !message?.message || !message?.key?.id) {
            return false;
        }

        if (!isViewOnce(message)) {
            return false;
        }

        const mediaInfo = getMediaInfo(message);

        if (!mediaInfo) {
            console.log('[VIEWONCE] Unsupported ViewOnce media type.');
            return false;
        }

        const cache = getCache(sock);
        const messageId = message.key.id;
        const chatId = message.key.remoteJid;

        if (cache.has(messageId)) {
            return true;
        }

        const buffer = await downloadMediaMessage(
            message,
            'buffer',
            {},
            {
                logger: sock.logger,
                reuploadRequest: async (msg) => {
                    if (typeof sock.updateMediaMessage !== 'function') {
                        throw new Error('Media reupload is not supported by this socket.');
                    }

                    return sock.updateMediaMessage(msg);
                }
            }
        );

        if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
            console.log('[VIEWONCE] Download returned an empty media buffer.');
            return false;
        }

        if (buffer.length > MAX_MEDIA_SIZE) {
            console.log(
                `[VIEWONCE] Media skipped: ${(buffer.length / 1024 / 1024).toFixed(2)} MB exceeds the 50 MB limit.`
            );
            return false;
        }

        cache.set(messageId, {
            buffer,
            chatId,
            type: mediaInfo.type,
            mimetype: mediaInfo.mimetype,
            caption: mediaInfo.caption,
            ptt: mediaInfo.ptt || false,
            fileName: mediaInfo.fileName || null,
            timestamp: Date.now()
        });

        cleanCache(cache);

        console.log(
            `[VIEWONCE] Cached ${mediaInfo.type} from ${chatId}. ID: ${messageId}`
        );

        return true;
    } catch (error) {
        console.error('[VIEWONCE] Could not cache incoming media:', error.message);
        return false;
    }
}

function getQuotedMessageId(message) {
    const content = message?.message;

    if (!content) return null;

    const possibleMessages = [
        content.extendedTextMessage,
        content.imageMessage,
        content.videoMessage,
        content.audioMessage,
        content.documentMessage,
        content.stickerMessage
    ];

    for (const item of possibleMessages) {
        const id = item?.contextInfo?.stanzaId;
        if (id) return id;
    }

    return null;
}

async function sendCached(
    sock,
    destination,
    sourceChatId,
    message,
    options = {}
) {
    try {
        const quotedId = getQuotedMessageId(message);

        if (!quotedId) {
            return false;
        }

        const cache = getCache(sock);
        cleanCache(cache);

        const cached = cache.get(quotedId);

        if (!cached) {
            return false;
        }

        if (sourceChatId && cached.chatId !== sourceChatId) {
            return false;
        }

        let media;

        switch (cached.type) {
            case 'image':
                media = {
                    image: cached.buffer,
                    mimetype: cached.mimetype,
                    caption: cached.caption || ''
                };
                break;

            case 'video':
                media = {
                    video: cached.buffer,
                    mimetype: cached.mimetype,
                    caption: cached.caption || ''
                };
                break;

            case 'audio':
                media = {
                    audio: cached.buffer,
                    mimetype: cached.mimetype,
                    ptt: cached.ptt
                };
                break;

            case 'document':
                media = {
                    document: cached.buffer,
                    mimetype: cached.mimetype,
                    fileName: cached.fileName || 'viewonce-file',
                    caption: cached.caption || ''
                };
                break;

            default:
                return false;
        }

        await sock.sendMessage(destination, media);

        return true;
    } catch (error) {
        console.error('[VIEWONCE] Failed to send cached media:', error.message);

        if (!options.silentOnError) {
            throw error;
        }

        return false;
    }
}

function getSelfJid(sock) {
    const id = sock?.user?.id;

    if (!id) return null;

    // Remove the device suffix, if one is present.
    return id.split(':')[0];
}

module.exports = {
    cacheIncoming,
    sendCached,
    getSelfJid
};
