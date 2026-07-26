const { Events, EmbedBuilder } = require('discord.js');
const db = require('../utils/database');

// Spam ve link koruması için geçici hafıza
const messageCache = new Map();
const linkPattern = /(discord\.gg\/|discordapp\.com\/invite\/|https?:\/\/[^\s]+)/gi;
const capsPattern = /[A-Z]{10,}/;

module.exports = {
    name: Events.MessageCreate,
    once: false,
    async execute(message) {
        if (message.author.bot) return;
        
        const guild = message.guild;
        if (!guild) return;

        // Bot sahibini koru
        const ownerId = process.env.OWNER_ID;
        if (message.author.id === ownerId) return;

        try {
            // Anti-Spam kontrolü
            const now = Date.now();
            const userKey = `spam_${message.author.id}`;
            
            if (!messageCache.has(userKey)) {
                messageCache.set(userKey, []);
            }

            const userMessages = messageCache.get(userKey);
            userMessages.push(now);
            
            // 5 saniyeden eski mesajları temizle
            const recentMessages = userMessages.filter(time => now - time < 5000);
            messageCache.set(userKey, recentMessages);

            // 5 saniyede 5'ten fazla mesaj
            if (recentMessages.length > 5) {
                await message.delete().catch(() => {});
                
                const warnEmbed = new EmbedBuilder()
                    .setColor(0xffa500)
                    .setDescription(`⚠️ ${message.author}, spam yapmayı kes!`)
                    .setFooter({ text: 'Otomatik spam koruması' });

                const sentWarn = await message.channel.send({ embeds: [warnEmbed] });
                setTimeout(() => sentWarn.delete().catch(() => {}), 5000);
                return;
            }

            // Link/Davet koruması
            if (linkPattern.test(message.content)) {
                // Yetkili ise izin ver
                if (message.member.permissions.has('ManageMessages')) return;

                await message.delete().catch(() => {});
                
                const linkWarn = new EmbedBuilder()
                    .setColor(0xff0000)
                    .setDescription(`❌ ${message.author}, davet/link paylaşımı yasak!`)
                    .setFooter({ text: 'Otomatik link koruması' });

                const sentWarn = await message.channel.send({ embeds: [linkWarn] });
                setTimeout(() => sentWarn.delete().catch(() => {}), 5000);
                return;
            }

            // Caps Lock koruması
            if (capsPattern.test(message.content)) {
                const capsRatio = (message.content.match(/[A-Z]/g) || []).length / message.content.length;
                
                if (capsRatio > 0.7) { // %70'ten fazla büyük harf
                    await message.delete().catch(() => {});
                    
                    const capsWarn = new EmbedBuilder()
                        .setColor(0xffa500)
                        .setDescription(`⚠️ ${message.author}, lütfen caps lock kullanma!`)
                        .setFooter({ text: 'Otomatik caps koruması' });

                    const sentWarn = await message.channel.send({ embeds: [capsWarn] });
                    setTimeout(() => sentWarn.delete().catch(() => {}), 5000);
                    return;
                }
            }

            // Oto-cevap kontrolü
            const otoCevaplar = db.getAutoResponses(guild.id);
            for (const cevap of otoCevaplar) {
                if (message.content.toLowerCase().includes(cevap.tetikleyici.toLowerCase())) {
                    await message.reply(cevap.yanit);
                    break;
                }
            }

            // Aktiflik sayacı
            db.incrementMessageCount(message.author.id, guild.id);

        } catch (error) {
            console.error('MessageCreate hatası:', error);
        }
    }
};

// Her dakikada bir cache'i temizle
setInterval(() => {
    const now = Date.now();
    for (const [key, messages] of messageCache.entries()) {
        const recent = messages.filter(time => now - time < 5000);
        if (recent.length === 0) {
            messageCache.delete(key);
        } else {
            messageCache.set(key, recent);
        }
    }
}, 60000);
