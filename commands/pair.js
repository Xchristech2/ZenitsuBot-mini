const axios = require('axios');

const PAIR_URL = 'https://gaajubot-mini.pxxlspace.cv/code';

async function pairCommand(sock, chatId, message, q) {
    try {
        // Pairing must happen in a private chat.
        if (!chatId.endsWith('@s.whatsapp.net')) {
            return sock.sendMessage(chatId, {
                text: '❌ Please use .pair in your private chat with the bot.'
            }, { quoted: message });
        }

        // Read number from q or message text.
        const messageText =
            message.body ||
            message.message?.conversation ||
            message.message?.extendedTextMessage?.text ||
            '';

        const input = q || messageText.replace(/^[.!#/]?pair\s*/i, '');

        if (!input.trim()) {
            return sock.sendMessage(chatId, {
                text: `⚡ *GAAJU PAIR*

Enter your WhatsApp number.

Example:
.pair 2348069675806`
            }, { quoted: message });
        }

        const number = input.replace(/[^0-9]/g, '');

        if (number.length < 7 || number.length > 15) {
            return sock.sendMessage(chatId, {
                text: '❌ Invalid WhatsApp number.'
            }, { quoted: message });
        }

        // Only allow the account owner to request their own code.
        const sender = message.key.participant || message.key.remoteJid;
        const senderNumber = sender.split('@')[0].split(':')[0];

        if (senderNumber !== number) {
            return sock.sendMessage(chatId, {
                text: '❌ You can only request a pairing code for your own WhatsApp number.'
            }, { quoted: message });
        }

        await sock.sendMessage(chatId, {
            text: '⏳ Generating your pairing code...'
        }, { quoted: message });

        const response = await axios.get(PAIR_URL, {
            params: { number },
            timeout: 30000,
            headers: {
                'User-Agent': 'GAAJU-MINI'
            }
        });

        const data = response.data;

        // Accept common API response formats.
        const code =
            data?.code ||
            data?.pairingCode ||
            data?.data?.code ||
            data?.result?.code;

        if (!code || typeof code !== 'string') {
            console.error('Pair API response:', data);
            throw new Error('Invalid pairing API response');
        }

        await sock.sendMessage(chatId, {
            text: `╭─❖ *GAAJU PAIR* ❖─
│
│ ✅ *Pairing Code Generated*
│
│ 🔐 Code: *${code}*
│
│ Open WhatsApp → Linked Devices
│ Select Link a Device and enter
│ the code shown above.
│
╰──────────────
⚡ Powered by Gaaju Tech`
        }, { quoted: message });

    } catch (error) {
        console.error(
            'Pair Command Error:',
            error.response?.data || error.message
        );

        let errorText = '❌ Failed to generate pairing code.';

        if (error.code === 'ECONNABORTED') {
            errorText = '⏱️ Pairing server timed out. Try again.';
        } else if (error.response) {
            errorText = `❌ Pairing server returned error ${error.response.status}.`;
        } else if (error.message === 'Invalid pairing API response') {
            errorText = '❌ Pairing server did not return a valid code.';
        }

        await sock.sendMessage(chatId, {
            text: errorText
        }, { quoted: message });
    }
}

module.exports = pairCommand;
