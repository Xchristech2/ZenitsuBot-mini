'use strict';

const { downloadMediaMessage } = require('@whiskeysockets/baileys');

const TTL_MS = 24 * 60 * 60 * 1000;
const MAX_MEDIA_BYTES = 50 * 1024 * 1024;
const MAX_CACHE_ITEMS = 100;
const caches = new WeakMap();
const triggers = new WeakMap();

function cacheFor(sock) {
  let cache = caches.get(sock);
  if (!cache) {
    cache = new Map();
    caches.set(sock, cache);
  }
  return cache;
}

function unwrapMessage(message) {
  let current = message;
  for (let i = 0; i < 8 && current; i++) {
    if (current.ephemeralMessage?.message) current = current.ephemeralMessage.message;
    else if (current.viewOnceMessageV2?.message) current = current.viewOnceMessageV2.message;
    else if (current.viewOnceMessageV2Extension?.message) current = current.viewOnceMessageV2Extension.message;
    else if (current.viewOnceMessage?.message) current = current.viewOnceMessage.message;
    else break;
  }
  return current;
}

function getMedia(message) {
  const content = unwrapMessage(message?.message || message);
  if (!content) return null;
  for (const [key, type] of [
    ['imageMessage', 'image'],
    ['videoMessage', 'video'],
    ['audioMessage', 'audio']
  ]) {
    if (content[key]) return { key, type, message: content[key] };
  }
  return null;
}

function isViewOnce(message) {
  const raw = message?.message || message;
  return !!(
    raw?.viewOnceMessageV2 || raw?.viewOnceMessageV2Extension || raw?.viewOnceMessage ||
    raw?.ephemeralMessage?.message?.viewOnceMessageV2 ||
    raw?.ephemeralMessage?.message?.viewOnceMessageV2Extension ||
    raw?.ephemeralMessage?.message?.viewOnceMessage ||
    getMedia(raw)?.message?.viewOnce
  );
}

function prune(cache) {
  const now = Date.now();
  for (const [id, item] of cache) {
    if (now - item.savedAt > TTL_MS) cache.delete(id);
  }
  while (cache.size > MAX_CACHE_ITEMS) cache.delete(cache.keys().next().value);
}

async function cacheIncoming(sock, message) {
  try {
    if (!sock || !message?.key?.id || !message.message || !isViewOnce(message)) return;
    const media = getMedia(message);
    if (!media) return;

    const buffer = await downloadMediaMessage(
      message,
      'buffer',
      {},
      { logger: undefined, reuploadRequest: sock.updateMediaMessage }
    );
    if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error('Downloaded media is empty.');
    if (buffer.length > MAX_MEDIA_BYTES) throw new Error('ViewOnce media exceeds the 50 MB cache limit.');

    const cache = cacheFor(sock);
    cache.set(message.key.id, {
      id: message.key.id,
      chatId: message.key.remoteJid,
      participant: message.key.participant || null,
      type: media.type,
      buffer,
      caption: media.message.caption || '',
      mimetype: media.message.mimetype || (media.type === 'image' ? 'image/jpeg' : media.type === 'video' ? 'video/mp4' : 'audio/ogg'),
      ptt: Boolean(media.message.ptt),
      savedAt: Date.now()
    });
    prune(cache);
    console.log(`[VIEWONCE] Cached ${media.type} message ${message.key.id} for this WhatsApp session.`);
  } catch (error) {
    console.error('[VIEWONCE] Could not cache incoming media:', error.message || error);
  }
}

function findCached(sock, chatId, message) {
  const context =
    message?.message?.extendedTextMessage?.contextInfo ||
    message?.message?.imageMessage?.contextInfo ||
    message?.message?.videoMessage?.contextInfo ||
    message?.message?.documentMessage?.contextInfo;
  const stanzaId = context?.stanzaId;
  const cache = cacheFor(sock);
  prune(cache);
  if (stanzaId) {
    const exact = cache.get(stanzaId);
    if (exact && (!exact.chatId || exact.chatId === chatId)) return exact;
  }
  return null;
}

async function sendCached(sock, destination, sourceChatId, message, options = {}) {
  const item = findCached(sock, sourceChatId, message);
  if (!item) {
    if (!options.silentOnMiss) {
      await sock.sendMessage(sourceChatId, {
        text: '❌ No cached ViewOnce media found. It may have expired, exceeded the size limit, or could not be downloaded when received.'
      }, { quoted: message });
    }
    return false;
  }

  const payload = item.type === 'image'
    ? { image: item.buffer, caption: item.caption || undefined, mimetype: item.mimetype }
    : item.type === 'video'
      ? { video: item.buffer, caption: item.caption || undefined, mimetype: item.mimetype }
      : { audio: item.buffer, mimetype: item.mimetype, ptt: item.ptt };

  await sock.sendMessage(destination, payload);
  return true;
}

function getSelfJid(sock) {
  const raw = sock?.user?.id || sock?.user?.jid;
  if (!raw) throw new Error('The bot WhatsApp account JID is not available yet.');
  return String(raw).replace(/:\d+@/, '@');
}

function getTrigger(sock) {
  return triggers.get(sock) || null;
}

function setTrigger(sock, value) {
  const cleaned = String(value || '').trim();
  if (!cleaned || /^off$/i.test(cleaned)) {
    triggers.delete(sock);
    return null;
  }
  if (cleaned.length > 40) throw new Error('Trigger must be 40 characters or fewer.');
  triggers.set(sock, cleaned.toLowerCase());
  return cleaned.toLowerCase();
}

async function handleTrigger(sock, message) {
  try {
    const trigger = getTrigger(sock);
    if (!trigger || !message?.key?.remoteJid || !message.message) return false;
    const text = String(
      message.message.conversation || message.message.extendedTextMessage?.text || ''
    ).trim().toLowerCase();
    if (text !== trigger) return false;

    const cache = cacheFor(sock);
    prune(cache);
    const latest = [...cache.values()].reverse().find(item => item.chatId === message.key.remoteJid);
    if (!latest) return false;

    const destination = getSelfJid(sock);
    const payload = latest.type === 'image'
      ? { image: latest.buffer, caption: latest.caption || undefined, mimetype: latest.mimetype }
      : latest.type === 'video'
        ? { video: latest.buffer, caption: latest.caption || undefined, mimetype: latest.mimetype }
        : { audio: latest.buffer, mimetype: latest.mimetype, ptt: latest.ptt };
    await sock.sendMessage(destination, payload);
    console.log(`[VIEWONCE] Trigger delivered cached media from ${message.key.remoteJid} to the bot self-chat.`);
    return true;
  } catch (error) {
    console.error('[VIEWONCE] Trigger delivery failed:', error.message || error);
    return false;
  }
}

module.exports = { cacheIncoming, sendCached, getSelfJid, getTrigger, setTrigger, handleTrigger };
