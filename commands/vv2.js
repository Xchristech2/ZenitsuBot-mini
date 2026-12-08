'use strict';

const viewonceManager = require('../lib/viewonceManager');

async function vv2Command(sock, chatId, message) {
  // Retrieve the cached original media and deliver it to the paired account's
  // private "Message yourself" chat. Do not redownload from quoted metadata:
  // quoted messages may not contain the media directPath.
  try {
    const jid = sock?.user?.id || sock?.user?.jid || '';
    const selfJid = String(jid).replace(/:\d+@/, '@');
    if (!selfJid || selfJid.endsWith('@g.us') || selfJid.endsWith('@broadcast')) {
      throw new Error('Could not determine your private self-chat JID.');
    }

    const sent = await viewonceManager.sendCached(sock, selfJid, message, {
      quote: false,
      silentOnMiss: true
    });

    if (!sent) {
      await sock.sendMessage(chatId, {
        text: '❌ No cached view-once media found. Reply directly to a new view-once photo/video received after the bot connected.'
      }, { quoted: message });
      return;
    }

  } catch (error) {
    console.error('[vv2] Cached retrieval failed:', error?.stack || error?.message || error);
    await sock.sendMessage(chatId, {
      text: '❌ Could not retrieve the cached view-once media: ' + (error?.message || 'Unknown error')
    }, { quoted: message });
  }
}

module.exports = vv2Command;
