// 🧹 Fix for ENOSPC / temp overflow in hosted panels
const fs = require('fs');
const path = require('path');

// Redirect temp storage away from system /tmp
const customTemp = path.join(process.cwd(), 'temp');
if (!fs.existsSync(customTemp)) fs.mkdirSync(customTemp, { recursive: true });
process.env.TMPDIR = customTemp;
process.env.TEMP = customTemp;
process.env.TMP = customTemp;

// Auto-cleaner every 3 hours
setInterval(() => {
    fs.readdir(customTemp, (err, files) => {
        if (err) return;
        for (const file of files) {
            const filePath = path.join(customTemp, file);
            fs.stat(filePath, (err, stats) => {
                if (!err && Date.now() - stats.mtimeMs > 3 * 60 * 60 * 1000) {
                    fs.unlink(filePath, () => { });
                }
            });
        }
    });
    console.log('🧹 Temp folder auto-cleaned');
}, 3 * 60 * 60 * 1000);

const settings = require('./settings');
require('./config.js');
const { isBanned } = require('./lib/isBanned');
const yts = require('yt-search');
const { fetchBuffer } = require('./lib/myfunc');
const fetch = require('node-fetch');
const ytdl = require('ytdl-core');
const axios = require('axios');
const ffmpeg = require('fluent-ffmpeg');
const { isSudo } = require('./lib/index');
const isOwnerOrSudo = require('./lib/isOwner');
const { autotypingCommand, isAutotypingEnabled, handleAutotypingForMessage, handleAutotypingForCommand, showTypingAfterCommand } = require('./commands/autotyping');
const { autoreadCommand, isAutoreadEnabled, handleAutoread } = require('./commands/autoread');

// Command imports
const tagAllCommand = require('./commands/tagall');
const helpCommand = require('./commands/help');
const banCommand = require('./commands/ban');
const { promoteCommand } = require('./commands/promote');
const { demoteCommand } = require('./commands/demote');
const muteCommand = require('./commands/mute');
const unmuteCommand = require('./commands/unmute');
const stickerCommand = require('./commands/sticker');
const isAdmin = require('./lib/isAdmin');
const warnCommand = require('./commands/warn');
const warningsCommand = require('./commands/warnings');
const ttsCommand = require('./commands/tts');
const { tictactoeCommand, handleTicTacToeMove } = require('./commands/tictactoe');
const { incrementMessageCount, topMembers } = require('./commands/topmembers');
const ownerCommand = require('./commands/owner');
const deleteCommand = require('./commands/delete');
const { handleAntilinkCommand, handleLinkDetection } = require('./commands/antilink');
const { handleAntitagCommand, handleTagDetection } = require('./commands/antitag');
const { Antilink } = require('./lib/antilink');
const { handleMentionDetection, mentionToggleCommand, setMentionCommand } = require('./commands/mention');
const memeCommand = require('./commands/meme');
const tagCommand = require('./commands/tag');
const tagNotAdminCommand = require('./commands/tagnotadmin');
const hideTagCommand = require('./commands/hidetag');
const jokeCommand = require('./commands/joke');
const quoteCommand = require('./commands/quote');
const factCommand = require('./commands/fact');
const weatherCommand = require('./commands/weather');
const newsCommand = require('./commands/news');
const kickCommand = require('./commands/kick');
const simageCommand = require('./commands/simage');
const attpCommand = require('./commands/attp');
const { startHangman, guessLetter } = require('./commands/hangman');
const { startTrivia, answerTrivia } = require('./commands/trivia');
const { complimentCommand } = require('./commands/compliment');
const { insultCommand } = require('./commands/insult');
const { eightBallCommand } = require('./commands/eightball');
const { lyricsCommand } = require('./commands/lyrics');
const { dareCommand } = require('./commands/dare');
const { truthCommand } = require('./commands/truth');
const { clearCommand } = require('./commands/clear');
const pingCommand = require('./commands/ping');
const aliveCommand = require('./commands/alive');
const blurCommand = require('./commands/img-blur');
const { welcomeCommand, handleJoinEvent } = require('./commands/welcome');
const { goodbyeCommand, handleLeaveEvent } = require('./commands/goodbye');
const githubCommand = require('./commands/github');
const { handleAntiBadwordCommand, handleBadwordDetection } = require('./lib/antibadword');
const antibadwordCommand = require('./commands/antibadword');
const { handleChatbotCommand, handleChatbotResponse } = require('./commands/chatbot');
const takeCommand = require('./commands/take');
const { flirtCommand } = require('./commands/flirt');
const characterCommand = require('./commands/character');
const wastedCommand = require('./commands/wasted');
const shipCommand = require('./commands/ship');
const groupInfoCommand = require('./commands/groupinfo');
const resetlinkCommand = require('./commands/resetlink');
const staffCommand = require('./commands/staff');
const unbanCommand = require('./commands/unban');
const emojimixCommand = require('./commands/emojimix');
const { handlePromotionEvent } = require('./commands/promote');
const { handleDemotionEvent } = require('./commands/demote');
const viewOnceCommand = require('./commands/viewonce');
const vv2Command = require('./commands/vv2');
const clearSessionCommand = require('./commands/clearsession');
const { autoStatusCommand, autoViewCommand, autoReactCommand, handleStatusUpdate } = require('./commands/autostatus');
const savestatusCommand = require('./commands/savestatus');
const { autoSave: savestatusAutoSave } = savestatusCommand;
const groupstatusCommand = require('./commands/groupstatus');
const antibotCommand = require('./commands/antibot');
const { handleAntibotDetection } = antibotCommand;
const { simpCommand } = require('./commands/simp');
const { stupidCommand } = require('./commands/stupid');
const stickerTelegramCommand = require('./commands/stickertelegram');
const textmakerCommand = require('./commands/textmaker');
const { handleAntideleteCommand, handleMessageRevocation, storeMessage } = require('./commands/antidelete');
const antiDeleteStatus = require('./commands/antideletestatus');
const clearTmpCommand = require('./commands/cleartmp');
const setProfilePicture = require('./commands/setpp');
const { setGroupDescription, setGroupName, setGroupPhoto } = require('./commands/groupmanage');
const instagramCommand = require('./commands/instagram');
const facebookCommand = require('./commands/facebook');
const twitterCommand = require('./commands/twitter');
const spotifyCommand = require('./commands/spotify');
const playCommand = require('./commands/play');
const tiktokCommand = require('./commands/tiktok');
const songCommand = require('./commands/song');
const aiCommand = require('./commands/ai');
const urlCommand = require('./commands/url');
const { handleTranslateCommand } = require('./commands/translate');
const { handleSsCommand } = require('./commands/ss');
const { addCommandReaction, handleAreactCommand } = require('./lib/reactions');
const { goodnightCommand } = require('./commands/goodnight');
const { shayariCommand } = require('./commands/shayari');
const { rosedayCommand } = require('./commands/roseday');
const imagineCommand = require('./commands/imagine');
const videoCommand = require('./commands/video');
const sudoCommand = require('./commands/sudo');
const { miscCommand, handleHeart } = require('./commands/misc');
const { animeCommand } = require('./commands/anime');
const { piesCommand, piesAlias } = require('./commands/pies');
const stickercropCommand = require('./commands/stickercrop');
const updateCommand = require('./commands/update');
const removebgCommand = require('./commands/removebg');
const { reminiCommand } = require('./commands/remini');
const { igsCommand } = require('./commands/igs');
const { anticallCommand, readState: readAnticallState } = require('./commands/anticall');
const { pmblockerCommand, readState: readPmBlockerState } = require('./commands/pmblocker');
const settingsCommand = require('./commands/settings');
const autorecordtypeFeature = require('./commands/autorecordtype');
const soraCommand = require('./commands/sora');
const { grouptimerCommand } = require('./commands/grouptimer');

// Global settings
global.packname = settings.packname;
global.author = settings.author;
global.channelLink = process.env.CHANNEL_LINK || '';
global.botname = settings.botName || 'GaajuBot-Mini';
global.ytch = process.env.YT_CHANNEL || 'Xchristech';

const channelInfo = {
    contextInfo: {
        forwardingScore: 1,
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
            newsletterJid: '120363406588763460@newsletter',
            newsletterName: 'Gaaju-Update',
            serverMessageId: -1
        }
    }
};

async function handleMessages(sock, messageUpdate, printLog) {
    try {
        const { messages, type } = messageUpdate;
        const message = messages[0];
        if (!message?.message) return;
        if (type !== 'notify') return;

        await autorecordtypeFeature.onMessage(sock, message);
        await handleAutoread(sock, message);

        if (message.message) storeMessage(sock, message);

        if (message.message?.protocolMessage?.type === 0) {
            await handleMessageRevocation(sock, message);
            return;
        }

        const chatId = message.key.remoteJid;
        const senderId = message.key.participant || message.key.remoteJid;
        const isGroup = chatId.endsWith('@g.us');
        const senderIsSudo = await isSudo(senderId);
        const senderIsOwnerOrSudo = await isOwnerOrSudo(senderId, sock, chatId);

        // Handle button responses
        if (message.message?.buttonsResponseMessage) {
            const buttonId = message.message.buttonsResponseMessage.selectedButtonId;
            const btnChatId = message.key.remoteJid;

            if (buttonId === 'channel') {
                await sock.sendMessage(btnChatId, {
                    text: '📢 *Join our Channel:*\nhttps://whatsapp.com/channel/0029VbBvGgyFsn0alyIDjw0z'
                }, { quoted: message });
                return;
            } else if (buttonId === 'owner') {
                await ownerCommand(sock, btnChatId);
                return;
            } else if (buttonId === 'support') {
                await sock.sendMessage(btnChatId, {
                    text: `🔗 *Support*\nhttps://chat.whatsapp.com/BzMpYlHMKVT3ORgLrcgGXh?mode=wwt`
                }, { quoted: message });
                return;
            }
        }

        const userMessage = (
            message.message?.conversation?.trim() ||
            message.message?.extendedTextMessage?.text?.trim() ||
            message.message?.imageMessage?.caption?.trim() ||
            message.message?.videoMessage?.caption?.trim() ||
            message.message?.buttonsResponseMessage?.selectedButtonId?.trim() ||
            ''
        ).toLowerCase().replace(/\.\s+/g, '.').trim();

        const rawText = message.message?.conversation?.trim() ||
            message.message?.extendedTextMessage?.text?.trim() ||
            message.message?.imageMessage?.caption?.trim() ||
            message.message?.videoMessage?.caption?.trim() ||
            '';

        if (userMessage.startsWith('.')) {
            console.log(`📝 Command used in ${isGroup ? 'group' : 'private'}: ${userMessage}`);
        }

        let isPublic = true;
        try {
            const data = JSON.parse(fs.readFileSync('./data/messageCount.json'));
            if (typeof data.isPublic === 'boolean') isPublic = data.isPublic;
        } catch (error) {
            console.error('Error checking access mode:', error);
        }
        const isOwnerOrSudoCheck = message.key.fromMe || senderIsOwnerOrSudo;

        if (isBanned(senderId) && !userMessage.startsWith('.unban')) {
            if (Math.random() < 0.1) {
                await sock.sendMessage(chatId, {
                    text: '❌ You are banned from using the bot. Contact an admin to get unbanned.',
                    ...channelInfo
                });
            }
            return;
        }

        // Game move
        if (/^[1-9]$/.test(userMessage) || userMessage.toLowerCase() === 'surrender') {
            await handleTicTacToeMove(sock, chatId, senderId, userMessage);
            return;
        }

        if (!message.key.fromMe) incrementMessageCount(chatId, senderId);

        // Moderation (always in groups)
        if (isGroup) {
            await handleAntibotDetection(sock, message);
            if (userMessage) {
                await handleBadwordDetection(sock, chatId, message, userMessage, senderId);
            }
            await Antilink(message, sock);
        }

        // PM blocker
        if (!isGroup && !message.key.fromMe && !senderIsSudo) {
            try {
                const pmState = readPmBlockerState();
                if (pmState.enabled) {
                    await sock.sendMessage(chatId, { text: pmState.message || 'Private messages are blocked. Please contact the owner in groups only.' });
                    await new Promise(r => setTimeout(r, 1500));
                    try { await sock.updateBlockStatus(chatId, 'block'); } catch (e) { }
                    return;
                }
            } catch (e) { }
        }

        if (!userMessage.startsWith('.')) {
            await handleAutotypingForMessage(sock, chatId, userMessage);
            if (isGroup) {
                await handleTagDetection(sock, chatId, message, senderId);
                await handleMentionDetection(sock, chatId, message);
                if (isPublic || isOwnerOrSudoCheck) {
                    await handleChatbotResponse(sock, chatId, message, userMessage, senderId);
                }
            }
            return;
        }

        if (!isPublic && !isOwnerOrSudoCheck) return;

        // Command categories
        const adminCommands = ['.mute', '.unmute', '.ban', '.unban', '.promote', '.demote', '.kick', '.tagall', '.tagnotadmin', '.hidetag', '.antilink', '.antitag', '.antibot', '.nobot', '.setgdesc', '.setgname', '.setgpp', '.groupstatus', '.togstatus', '.swgc', '.gstatus', '.gs', '.grouptimer', '.welcome', '.goodbye', '.antibadword', '.chatbot'];
        const isAdminCommand = adminCommands.some(cmd => userMessage.startsWith(cmd));

        const ownerCommands = ['.mode', '.autostatus', '.autoviewstatus', '.autoreactstatus', '.autostatusreact', '.autostatusreply', '.savestatus', '.savesm', '.savest', '.antidelete', '.antideletestatus', '.cleartmp', '.setpp', '.clearsession', '.areact', '.autoreact', '.autotyping', '.autoread', '.autorecordtype', '.pmblocker', '.anticall', '.sudo'];
        const isOwnerCommand = ownerCommands.some(cmd => userMessage.startsWith(cmd));

        let isSenderAdmin = false;
        let isBotAdmin = false;

        if (isGroup && isAdminCommand) {
            const adminStatus = await isAdmin(sock, chatId, senderId);
            isSenderAdmin = adminStatus.isSenderAdmin;
            isBotAdmin = adminStatus.isBotAdmin;

            if (!isBotAdmin) {
                await sock.sendMessage(chatId, { text: 'Please make the bot an admin to use admin commands.', ...channelInfo }, { quoted: message });
                return;
            }

            const needsSenderAdmin = (
                userMessage.startsWith('.mute') ||
                userMessage === '.unmute' ||
                userMessage.startsWith('.ban') ||
                userMessage.startsWith('.unban') ||
                userMessage.startsWith('.promote') ||
                userMessage.startsWith('.demote') ||
                userMessage.startsWith('.welcome') ||
                userMessage.startsWith('.goodbye') ||
                userMessage.startsWith('.antibadword') ||
                userMessage.startsWith('.chatbot')
            );
            if (needsSenderAdmin && !isSenderAdmin && !message.key.fromMe) {
                await sock.sendMessage(chatId, {
                    text: 'Sorry, only group admins can use this command.',
                    ...channelInfo
                }, { quoted: message });
                return;
            }
        }

        if (isOwnerCommand) {
            if (!message.key.fromMe && !senderIsOwnerOrSudo) {
                await sock.sendMessage(chatId, { text: '❌ This command is only available for the owner or sudo!' }, { quoted: message });
                return;
            }
        }

        let commandExecuted = false;
        const args = userMessage.split(/\s+/).slice(1);
        const argString = args.join(' ');

        switch (true) {
            // ─────────── Basic / info ───────────
            case userMessage === '.simage': {
                const quotedMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
                if (quotedMessage?.stickerMessage) {
                    await simageCommand(sock, quotedMessage, chatId);
                } else {
                    await sock.sendMessage(chatId, { text: 'Please reply to a sticker with the .simage command to convert it.', ...channelInfo }, { quoted: message });
                }
                commandExecuted = true;
                break;
            }
            case userMessage === '.help' || userMessage === '.menu' || userMessage === '.bot' || userMessage === '.list':
                await helpCommand(sock, chatId, message, global.channelLink);
                commandExecuted = true;
                break;
            case userMessage === '.ping':
                await pingCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage === '.alive':
                await aliveCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage === '.owner':
                await ownerCommand(sock, chatId);
                commandExecuted = true;
                break;
            case userMessage === '.git' || userMessage === '.github' || userMessage === '.sc' || userMessage === '.script' || userMessage === '.repo':
                await githubCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage === '.settings':
                await settingsCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.update'):
                await updateCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.sudo'):
                await sudoCommand(sock, chatId, message, senderId);
                commandExecuted = true;
                break;

            // ─────────── Stickers ───────────
            case userMessage === '.sticker' || userMessage === '.s':
                await stickerCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.take') || userMessage.startsWith('.steal'):
                await takeCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.stickercrop'):
                await stickercropCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.stickertelegram') || userMessage.startsWith('.stickertele'):
                await stickerTelegramCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.emojimix'):
                await emojimixCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.attp'):
                await attpCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.textmaker') || userMessage.startsWith('.textpro'):
                await textmakerCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;

            // ─────────── Media download ───────────
            case userMessage.startsWith('.play'):
                if (!argString) {
                    await sock.sendMessage(chatId, { text: 'Usage: .play <song name>', ...channelInfo }, { quoted: message });
                } else {
                    await playCommand(sock, chatId, message, argString);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.song'):
                if (!argString) {
                    await sock.sendMessage(chatId, { text: 'Usage: .song <song name>', ...channelInfo }, { quoted: message });
                } else {
                    await songCommand(sock, chatId, message, argString);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.video'):
                if (!argString) {
                    await sock.sendMessage(chatId, { text: 'Usage: .video <query>', ...channelInfo }, { quoted: message });
                } else {
                    await videoCommand(sock, chatId, message, argString);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.yta') || userMessage.startsWith('.ytmp3'):
                await playCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.y tv') || userMessage.startsWith('.ytv'):
                await videoCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.tiktok') || userMessage.startsWith('.ttdl') || userMessage.startsWith('.tt '):
                await tiktokCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.instagram') || userMessage.startsWith('.ig'):
                await instagramCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.facebook') || userMessage.startsWith('.fb'):
                await facebookCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.twitter') || userMessage.startsWith('.tw') || userMessage.startsWith('.x '):
                await twitterCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.spotify') || userMessage.startsWith('.sp'):
                await spotifyCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.igs'):
                await igsCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;

            // ─────────── AI / image gen ───────────
            case userMessage.startsWith('.ai'):
                await aiCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.imagine'):
                await imagineCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.sora'):
                await soraCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.removebg'):
                await removebgCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.remini'):
                await reminiCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.blur'):
                {
                    const qm = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
                    await blurCommand(sock, chatId, message, qm);
                }
                commandExecuted = true;
                break;

            // ─────────── Utilities ───────────
            case userMessage.startsWith('.translate') || userMessage.startsWith('.trt'):
                await handleTranslateCommand(sock, chatId, message, userMessage);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.ss') || userMessage.startsWith('.screenshot'):
                await handleSsCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.url'):
                await urlCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;

            // ─────────── Fun / games ───────────
            case userMessage === '.meme':
                await memeCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage === '.joke':
                await jokeCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage === '.quote':
                await quoteCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage === '.fact':
                await factCommand(sock, chatId, message, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.weather'):
                {
                    const city = userMessage.slice(9).trim();
                    if (city) await weatherCommand(sock, chatId, message, city);
                    else await sock.sendMessage(chatId, { text: 'Please specify a city, e.g., .weather London', ...channelInfo }, { quoted: message });
                }
                commandExecuted = true;
                break;
            case userMessage === '.news':
                await newsCommand(sock, chatId);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.ttt') || userMessage.startsWith('.tictactoe'):
                await tictactoeCommand(sock, chatId, senderId, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.move'):
                {
                    const position = parseInt(args[0]);
                    if (isNaN(position)) await sock.sendMessage(chatId, { text: 'Please provide a valid position number for Tic-Tac-Toe move.', ...channelInfo }, { quoted: message });
                    else await handleTicTacToeMove(sock, chatId, senderId, String(position));
                }
                commandExecuted = true;
                break;
            case userMessage === '.topmembers':
                topMembers(sock, chatId, isGroup);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.hangman'):
                startHangman(sock, chatId);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.guess'):
                if (args[0]) guessLetter(sock, chatId, args[0]);
                else await sock.sendMessage(chatId, { text: 'Please guess a letter using .guess <letter>', ...channelInfo }, { quoted: message });
                commandExecuted = true;
                break;
            case userMessage.startsWith('.trivia'):
                startTrivia(sock, chatId);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.answer'):
                if (argString) answerTrivia(sock, chatId, argString);
                else await sock.sendMessage(chatId, { text: 'Please provide an answer using .answer <answer>', ...channelInfo }, { quoted: message });
                commandExecuted = true;
                break;
            case userMessage.startsWith('.compliment'):
                await complimentCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.insult'):
                await insultCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.8ball'):
                await eightBallCommand(sock, chatId, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.lyrics'):
                await lyricsCommand(sock, chatId, argString, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.simp'):
                {
                    const quotedMsg = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
                    const mentionedJid = message.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
                    await simpCommand(sock, chatId, quotedMsg, mentionedJid, senderId);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.stupid') || userMessage.startsWith('.itssostupid') || userMessage.startsWith('.iss'):
                {
                    const stupidQuotedMsg = message.message?.extendedTextMessage?.contextInfo?.quotedMessage;
                    const stupidMentionedJid = message.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
                    await stupidCommand(sock, chatId, stupidQuotedMsg, stupidMentionedJid, senderId, args);
                }
                commandExecuted = true;
                break;
            case userMessage === '.dare':
                await dareCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage === '.truth':
                await truthCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.flirt'):
                await flirtCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.character'):
                await characterCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.wasted'):
                await wastedCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.ship'):
                await shipCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.goodnight') || userMessage.startsWith('.gn'):
                await goodnightCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.shayari'):
                await shayariCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.roseday') || userMessage.startsWith('.rose'):
                await rosedayCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.anime'):
                await animeCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.pies') || userMessage === '.pies':
                await piesCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.misc'):
                await miscCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;

            // ─────────── Moderation ───────────
            case userMessage.startsWith('.kick'):
                {
                    const mentionedJidListKick = message.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
                    await kickCommand(sock, chatId, senderId, mentionedJidListKick, message);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.mute'):
                {
                    const muteArg = args[0];
                    const muteDuration = muteArg !== undefined ? parseInt(muteArg, 10) : undefined;
                    if (muteArg !== undefined && (isNaN(muteDuration) || muteDuration <= 0)) {
                        await sock.sendMessage(chatId, { text: 'Please provide a valid number of minutes or use .mute with no number to mute immediately.', ...channelInfo }, { quoted: message });
                    } else {
                        await muteCommand(sock, chatId, senderId, message, muteDuration);
                    }
                }
                commandExecuted = true;
                break;
            case userMessage === '.unmute':
                await unmuteCommand(sock, chatId, senderId);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.ban'):
                if (!isGroup && !message.key.fromMe && !senderIsSudo) {
                    await sock.sendMessage(chatId, { text: 'Only owner/sudo can use .ban in private chat.' }, { quoted: message });
                    break;
                }
                await banCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.unban'):
                if (!isGroup && !message.key.fromMe && !senderIsSudo) {
                    await sock.sendMessage(chatId, { text: 'Only owner/sudo can use .unban in private chat.' }, { quoted: message });
                    break;
                }
                await unbanCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.warnings'):
                {
                    const mentionedJidListWarnings = message.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
                    await warningsCommand(sock, chatId, mentionedJidListWarnings);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.warn'):
                {
                    const mentionedJidListWarn = message.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
                    await warnCommand(sock, chatId, senderId, mentionedJidListWarn, message);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.promote'):
                {
                    const mentioned = message.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
                    await promoteCommand(sock, chatId, mentioned, message);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.demote'):
                {
                    const mentioned = message.message.extendedTextMessage?.contextInfo?.mentionedJid || [];
                    await demoteCommand(sock, chatId, mentioned, message);
                }
                commandExecuted = true;
                break;
            case userMessage === '.tagall':
                await tagAllCommand(sock, chatId, senderId, message);
                commandExecuted = true;
                break;
            case userMessage === '.tagnotadmin':
                await tagNotAdminCommand(sock, chatId, senderId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.hidetag'):
                {
                    const messageText = rawText.slice(8).trim();
                    const replyMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage || null;
                    await hideTagCommand(sock, chatId, senderId, messageText, replyMessage, message);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.tag'):
                {
                    const messageText = rawText.slice(4).trim();
                    const replyMessage = message.message?.extendedTextMessage?.contextInfo?.quotedMessage || null;
                    await tagCommand(sock, chatId, senderId, messageText, replyMessage, message);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.antibot') || userMessage.startsWith('.nobot'):
                await antibotCommand(sock, chatId, message, senderId);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.antilink'):
                if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message }); return; }
                if (!isBotAdmin) { await sock.sendMessage(chatId, { text: 'Please make the bot an admin first.', ...channelInfo }, { quoted: message }); return; }
                await handleAntilinkCommand(sock, chatId, userMessage, senderId, isSenderAdmin, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.antitag'):
                if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message }); return; }
                if (!isBotAdmin) { await sock.sendMessage(chatId, { text: 'Please make the bot an admin first.', ...channelInfo }, { quoted: message }); return; }
                await handleAntitagCommand(sock, chatId, userMessage, senderId, isSenderAdmin, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.antibadword'):
                if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message }); return; }
                {
                    const s = await isAdmin(sock, chatId, senderId);
                    isSenderAdmin = s.isSenderAdmin;
                    isBotAdmin = s.isBotAdmin;
                    if (!isBotAdmin) { await sock.sendMessage(chatId, { text: '*Bot must be admin to use this feature*', ...channelInfo }, { quoted: message }); return; }
                    await antibadwordCommand(sock, chatId, message, senderId, isSenderAdmin);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.chatbot'):
                if (!isGroup) { await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message }); return; }
                {
                    const s = await isAdmin(sock, chatId, senderId);
                    isSenderAdmin = s.isSenderAdmin;
                    if (!isSenderAdmin && !message.key.fromMe) {
                        await sock.sendMessage(chatId, { text: 'Only group admins can configure the chatbot.', ...channelInfo }, { quoted: message });
                    } else {
                        await handleChatbotCommand(sock, chatId, message, argString);
                    }
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.delete') || userMessage.startsWith('.del'):
                await deleteCommand(sock, chatId, message, senderId);
                commandExecuted = true;
                break;
            case userMessage === '.clear':
                await clearCommand(sock, chatId);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.welcome'):
                if (isGroup) {
                    if (!isSenderAdmin) {
                        const s = await isAdmin(sock, chatId, senderId);
                        isSenderAdmin = s.isSenderAdmin;
                    }
                    if (isSenderAdmin || message.key.fromMe) await welcomeCommand(sock, chatId, message);
                    else await sock.sendMessage(chatId, { text: 'Sorry, only group admins can use this command.', ...channelInfo }, { quoted: message });
                } else {
                    await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message });
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.goodbye'):
                if (isGroup) {
                    if (!isSenderAdmin) {
                        const s = await isAdmin(sock, chatId, senderId);
                        isSenderAdmin = s.isSenderAdmin;
                    }
                    if (isSenderAdmin || message.key.fromMe) await goodbyeCommand(sock, chatId, message);
                    else await sock.sendMessage(chatId, { text: 'Sorry, only group admins can use this command.', ...channelInfo }, { quoted: message });
                } else {
                    await sock.sendMessage(chatId, { text: 'This command can only be used in groups.', ...channelInfo }, { quoted: message });
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.groupinfo'):
                await groupInfoCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.resetlink'):
                await resetlinkCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.staff'):
                await staffCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.grouptimer'):
                await grouptimerCommand(sock, chatId, senderId, args, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.setgdesc'):
                await setGroupDescription(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.setgname'):
                await setGroupName(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.setgpp'):
                await setGroupPhoto(sock, chatId, message);
                commandExecuted = true;
                break;

            // ─────────── Owner / settings ───────────
            case userMessage === '.settings':
                await settingsCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.mode'):
                {
                    let data;
                    try {
                        data = JSON.parse(fs.readFileSync('./data/messageCount.json'));
                    } catch (error) {
                        console.error('Error reading access mode:', error);
                        await sock.sendMessage(chatId, { text: 'Failed to read bot mode status', ...channelInfo });
                        break;
                    }
                    const action = args[0]?.toLowerCase();
                    if (!action) {
                        const currentMode = data.isPublic ? 'public' : 'private';
                        await sock.sendMessage(chatId, {
                            text: `Current bot mode: *${currentMode}*\n\nUsage: .mode public/private`,
                            ...channelInfo
                        }, { quoted: message });
                        break;
                    }
                    if (action !== 'public' && action !== 'private') {
                        await sock.sendMessage(chatId, { text: 'Usage: .mode public/private', ...channelInfo }, { quoted: message });
                        break;
                    }
                    try {
                        data.isPublic = action === 'public';
                        fs.writeFileSync('./data/messageCount.json', JSON.stringify(data, null, 2));
                        await sock.sendMessage(chatId, { text: `Bot is now in *${action}* mode`, ...channelInfo });
                    } catch (error) {
                        console.error('Error updating access mode:', error);
                        await sock.sendMessage(chatId, { text: 'Failed to update bot access mode', ...channelInfo });
                    }
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.autorecordtype'):
                await autorecordtypeFeature.command(sock, chatId, message, args);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.autoviewstatus'):
                await autoViewCommand(sock, chatId, message, args);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.autoreactstatus') || userMessage.startsWith('.autostatusreact') || userMessage.startsWith('.autostatusreply'):
                await autoReactCommand(sock, chatId, message, args);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.autostatus'):
                {
                    if (args[0] === 'react') await autoReactCommand(sock, chatId, message, args.slice(1));
                    else await autoViewCommand(sock, chatId, message, args);
                }
                commandExecuted = true;
                break;
            case userMessage.startsWith('.savestatus'):
                await savestatusCommand(sock, chatId, message, senderId);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.antideletestatus'):
                await antiDeleteStatus.command(sock, chatId, message, args);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.antidelete'):
                await handleAntideleteCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.anticall'):
                await anticallCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.pmblocker'):
                await pmblockerCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.cleartmp'):
                await clearTmpCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.setpp') || userMessage.startsWith('.setprofilepic'):
                await setProfilePicture(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.clearsession'):
                await clearSessionCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.areact') || userMessage.startsWith('.autoreact'):
                await handleAreactCommand(sock, chatId, message, argString);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.autotyping'):
                await autotypingCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.autoread'):
                await autoreadCommand(sock, chatId, message);
                commandExecuted = true;
                break;

            // ─────────── Mention ───────────
            case userMessage.startsWith('.mention '):
                {
                    const isOwner = message.key.fromMe || senderIsSudo;
                    await mentionToggleCommand(sock, chatId, message, argString, isOwner);
                }
                commandExecuted = true;
                break;
            case userMessage === '.setmention':
                {
                    const isOwner = message.key.fromMe || senderIsSudo;
                    await setMentionCommand(sock, chatId, message, isOwner);
                }
                commandExecuted = true;
                break;

            // ─────────── View once ───────────
            case userMessage.startsWith('.viewonce') || userMessage.startsWith('.vv'):
                await viewOnceCommand(sock, chatId, message);
                commandExecuted = true;
                break;
            case userMessage.startsWith('.vv2'):
                await vv2Command(sock, chatId, message);
                commandExecuted = true;
                break;

            // ─────────── Status ───────────
            case userMessage.startsWith('.groupstatus'):
                await groupstatusCommand(sock, chatId, message);
                commandExecuted = true;
                break;

            default:
                break;
        }

        if (commandExecuted) {
            try { await handleAutotypingForCommand(sock, chatId); }
            catch (error) { console.error('[AUTOTYPING] command indicator failed:', error.message); }
        }
    } catch (error) {
        console.error('[MESSAGE] handler error:', error.stack || error.message);
    }
}

async function handleGroupParticipantUpdate(sock, update) {
    try {
        const { id, participants, action } = update || {};
        if (!id || !Array.isArray(participants)) return;
        for (const participant of participants) {
            if (action === 'add') await handleJoinEvent(sock, id, participant);
            else if (action === 'remove') await handleLeaveEvent(sock, id, participant);
            else if (action === 'promote') await handlePromotionEvent(sock, id, participant);
            else if (action === 'demote') await handleDemotionEvent(sock, id, participant);
        }
    } catch (error) {
        console.error('[GROUP UPDATE] handler error:', error.stack || error.message);
    }
}

async function handleStatus(sock, update) {
    try {
        await handleStatusUpdate(sock, update);
        const statusMessages = Array.isArray(update?.messages) ? update.messages : [];
        for (const msg of statusMessages) {
            await savestatusAutoSave(sock, msg);
            await antiDeleteStatus.capture(sock, msg);
        }
        if (update?.key?.remoteJid === 'status@broadcast') {
            await antiDeleteStatus.capture(sock, { key: update.key, message: update.message });
        }
    } catch (error) {
        console.error('[STATUS] handler error:', error.stack || error.message);
    }
}

async function handleStatusDelete(sock, update) {
    try { await antiDeleteStatus.handleDelete(sock, update); }
    catch (error) { console.error('[STATUS DELETE] handler error:', error.stack || error.message); }
}

module.exports = { handleMessages, handleGroupParticipantUpdate, handleStatus, handleStatusDelete };
