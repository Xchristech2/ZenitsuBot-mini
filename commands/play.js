const axios = require('axios');

const API_URL = 'https://api.drextrash.online/downloader/ytplay';
const MAX_AUDIO_BYTES = 64 * 1024 * 1024;

function progressBar(percent, width = 12) {
  const safe = Math.max(0, Math.min(100, Math.round(percent)));
  const filled = Math.round((safe / 100) * width);
  return '█'.repeat(filled) + '░'.repeat(width - filled);
}

function safeFileName(value) {
  const cleaned = String(value || 'YouTube Audio')
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 100);
  return `${cleaned || 'YouTube Audio'}.mp3`;
}

function looksLikeMp3(buffer, contentType = '') {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return false;
  const hasId3 = buffer.toString('ascii', 0, 3) === 'ID3';
  const hasMpegFrame = buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0;
  const type = String(contentType).toLowerCase();
  return hasId3 || hasMpegFrame || type.includes('audio/mpeg') || type.includes('audio/mp3');
}

async function createProgress(sock, chatId, message) {
  const sent = await sock.sendMessage(chatId, {
    text: `⏳ *GaajuBot-Mini YouTube Play*\n\n${progressBar(0)} 0%\nPreparing your search...`
  }, { quoted: message });

  let lastPercent = -1;
  let lastUpdate = 0;
  let lastStatus = '';

  const update = async (percent, status, force = false) => {
    const safe = Math.max(0, Math.min(100, Math.round(percent)));
    const now = Date.now();
    if (!force && safe < lastPercent + 4 && now - lastUpdate < 1000) return;
    if (!force && safe === lastPercent && status === lastStatus) return;

    lastPercent = safe;
    lastUpdate = now;
    lastStatus = status;
    try {
      await sock.sendMessage(chatId, {
        text: `⏳ *GaajuBot-Mini YouTube Play*\n\n${progressBar(safe)} ${safe}%\n${status}`,
        edit: sent.key
      });
    } catch (error) {
      console.log('[PLAY] Progress update skipped:', error?.message || error);
    }
  };

  return {
    update,
    done: async title => {
      try {
        await sock.sendMessage(chatId, {
          text: `✅ *YouTube audio ready*\n\n${progressBar(100)} 100%\n${title}`,
          edit: sent.key
        });
      } catch (error) {
        console.log('[PLAY] Final progress update skipped:', error?.message || error);
      }
    },
    fail: async reason => {
      try {
        await sock.sendMessage(chatId, {
          text: `❌ *YouTube Play failed*\n\n${reason}`,
          edit: sent.key
        });
      } catch (error) {
        console.log('[PLAY] Failure progress update skipped:', error?.message || error);
      }
    }
  };
}

async function playCommand(sock, chatId, message) {
  let progress;

  try {
    const rawText =
      message.message?.conversation ||
      message.message?.extendedTextMessage?.text ||
      message.message?.imageMessage?.caption ||
      message.message?.videoMessage?.caption ||
      '';
    const query = rawText.replace(/^\.play\s*/i, '').trim();

    if (!query) {
      await sock.sendMessage(chatId, {
        text: 'Usage: .play <song name or artist>'
      }, { quoted: message });
      return;
    }

    progress = await createProgress(sock, chatId, message);
    await progress.update(5, `Searching YouTube for: *${query.slice(0, 100)}*`, true);

    const apiResponse = await axios.get(API_URL, {
      params: { q: query },
      timeout: 45000,
      maxRedirects: 5,
      validateStatus: status => status >= 200 && status < 500,
      headers: {
        Accept: 'application/json',
        'User-Agent': 'GaajuBot-Mini/1.0'
      }
    });

    if (apiResponse.status < 200 || apiResponse.status >= 300) {
      throw new Error(`YouTube API returned HTTP ${apiResponse.status}`);
    }

    const payload = apiResponse.data;
    const result = payload?.result;
    if (payload?.status !== true || !result || typeof result !== 'object') {
      throw new Error(payload?.error || 'The YouTube API did not return a result.');
    }

    const downloadUrl = String(result.download_url || '').trim();
    if (!/^https:\/\//i.test(downloadUrl)) {
      throw new Error('The API did not return a valid secure MP3 download link.');
    }

    const title = String(result.title || query).trim().slice(0, 160);
    const duration = result.duration ? ` • ${result.duration}` : '';
    await progress.update(12, `Found: *${title}*${duration}\nPreparing MP3 download...`, true);

    const audioResponse = await axios.get(downloadUrl, {
      responseType: 'arraybuffer',
      timeout: 180000,
      maxRedirects: 5,
      maxContentLength: MAX_AUDIO_BYTES,
      maxBodyLength: MAX_AUDIO_BYTES,
      validateStatus: status => status >= 200 && status < 400,
      headers: {
        Accept: 'audio/mpeg,audio/*,application/octet-stream;q=0.9,*/*;q=0.5',
        'Accept-Encoding': 'identity',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
        Referer: 'https://api.drextrash.online/'
      },
      onDownloadProgress: event => {
        const loaded = Number(event.loaded || 0);
        const total = Number(event.total || 0);
        if (total > 0) {
          const percent = 12 + Math.min(1, loaded / total) * 73;
          progress.update(percent, `Downloading MP3... ${(loaded / 1024 / 1024).toFixed(1)} / ${(total / 1024 / 1024).toFixed(1)} MB`).catch(() => {});
        } else {
          progress.update(12, `Downloading MP3... ${(loaded / 1024 / 1024).toFixed(1)} MB received`).catch(() => {});
        }
      }
    });

    const audioBuffer = Buffer.from(audioResponse.data);
    const contentType = audioResponse.headers?.['content-type'] || '';
    if (!audioBuffer.length) throw new Error('The MP3 download was empty.');
    if (audioBuffer.length > MAX_AUDIO_BYTES) throw new Error('The MP3 exceeds the 64 MB size limit.');
    if (/text\/html|application\/json/i.test(contentType) || !looksLikeMp3(audioBuffer, contentType)) {
      throw new Error('The download link did not return a valid MP3 audio file.');
    }

    await progress.update(90, `Downloaded ${(audioBuffer.length / 1024 / 1024).toFixed(1)} MB. Sending audio to WhatsApp...`, true);

    await sock.sendMessage(chatId, {
      audio: audioBuffer,
      mimetype: 'audio/mpeg',
      fileName: safeFileName(title),
      ptt: false
    }, { quoted: message });

    await progress.done(title);
    console.log(`[PLAY] Sent "${title}" (${audioBuffer.length} bytes)`);
  } catch (error) {
    console.error('[PLAY] YouTube audio download failed:', error?.response?.status || error?.message || error);
    const messageText = error?.message || 'Unknown error';
    let userMessage = 'Download failed. Please try another song title.';
    if (/HTTP 451|blocked|unavailable in your region/i.test(messageText)) {
      userMessage = 'The YouTube source is currently blocked or unavailable. Please try again later.';
    } else if (/timeout|ETIMEDOUT|ECONNABORTED/i.test(messageText)) {
      userMessage = 'The download timed out. Please try again.';
    } else if (/64 MB/i.test(messageText)) {
      userMessage = messageText;
    }

    if (progress) await progress.fail(userMessage);
    else await sock.sendMessage(chatId, { text: `❌ ${userMessage}` }, { quoted: message });
  }
}

module.exports = playCommand;
