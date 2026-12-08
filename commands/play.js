const axios = require('axios');

async function playCommand(sock, chatId, message) {
    try {
        const text =
            message.message?.conversation ||
            message.message?.extendedTextMessage?.text ||
            '';

        const searchQuery = text.split(' ').slice(1).join(' ').trim();

        if (!searchQuery) {
            return await sock.sendMessage(chatId, {
                text: 'What song do you want to search for?'
            });
        }

        await sock.sendMessage(chatId, {
            text: '🔎 Searching for your song...'
        });

        const response = await axios.get(
            'https://api.drextrash.online/downloader/ytplay',
            {
                params: { q: searchQuery },
                timeout: 30000
            }
        );

        const data = response.data;

        if (!data?.status || !data?.result) {
            return await sock.sendMessage(chatId, {
                text: 'No song found. Please try another search.'
            });
        }

        const song = data.result;

        if (!song.download_url) {
            return await sock.sendMessage(chatId, {
                text: 'Song found but download link is unavailable. Please try another search.'
            });
        }

        // Notify user we're fetching the audio
        await sock.sendMessage(chatId, {
            text: '📥 Downloading audio...'
        }, { quoted: message });

        // Download the mp3 into a buffer
        const audioRes = await axios.get(song.download_url, {
            responseType: 'arraybuffer',
            timeout: 60000,
            maxContentLength: 100 * 1024 * 1024, // 100 MB safety cap
            maxBodyLength: 100 * 1024 * 1024,
            headers: {
                'User-Agent': 'Mozilla/5.0'
            }
        });

        const audioBuffer = Buffer.from(audioRes.data);

        // Send as audio only — no caption card
        await sock.sendMessage(chatId, {
            audio: audioBuffer,
            mimetype: 'audio/mpeg',
            fileName: `${(song.title || 'song').replace(/[\\/:*?"<>|]/g, '')}.mp3`,
            ptt: false
        }, { quoted: message });

    } catch (error) {
        console.error('Play command error:', error.message);

        await sock.sendMessage(chatId, {
            text: 'Song search failed. Please try again later.'
        });
    }
}

module.exports = playCommand;
