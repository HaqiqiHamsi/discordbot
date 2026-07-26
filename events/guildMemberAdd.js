const { Events, EmbedBuilder } = require('discord.js');
const db = require('../utils/database');

module.exports = {
    name: Events.GuildMemberAdd,
    once: false,
    async execute(member) {
        try {
            const guild = member.guild;

            // Bot ekleme koruması
            if (member.user.bot) {
                const fetchedLogs = await guild.fetchAuditLogs({
                    limit: 1,
                    type: 28 // Bot ekleme
                });

                const addLog = fetchedLogs.entries.first();
                if (!addLog) return;

                const { executor } = addLog;

                // Bot sahibi eklediyse izin ver
                const ownerId = process.env.OWNER_ID;
                if (executor.id === ownerId) return;

                // Yetkili olmayan biri bot eklediyse
                const botMember = guild.members.me;
                const executorMember = await guild.members.fetch(executor.id);

                if (botMember.roles.highest.position > executorMember.roles.highest.position) {
                    // Botu at
                    await member.kick('Yetkisiz bot ekleme - Guard koruması');

                    // Ekleyenin yetkilerini al
                    await executorMember.setRoles([]);

                    // Log gönder
                    const logChannelId = db.getSetting('log_kanali');
                    if (logChannelId) {
                        const logChannel = guild.channels.cache.get(logChannelId);
                        if (logChannel) {
                            const embed = new EmbedBuilder()
                                .setColor(0xff0000)
                                .setTitle('🛡️ YETKİSİZ BOT EKLEME!')
                                .setDescription(`Yetkisiz bot ekleme tespit edildi!`)
                                .addFields(
                                    { name: 'Bot', value: `${member.user.tag}`, inline: true },
                                    { name: 'Ekleyen', value: `${executor.tag}`, inline: true },
                                    { name: 'Aksiyon', value: 'Bot atıldı, yetkiler alındı', inline: true }
                                )
                                .setTimestamp();

                            await logChannel.send({ embeds: [embed] });
                        }
                    }
                }
                return;
            }

            // Hoşgeldin mesajı
            const hosgeldinKanalId = db.getSetting('hosgeldin_kanali');
            if (hosgeldinKanalId) {
                const channel = guild.channels.cache.get(hosgeldinKanalId);
                if (channel && channel.isTextBased()) {
                    const embed = new EmbedBuilder()
                        .setColor(0x00ff00)
                        .setTitle('🎉 Hoş Geldin!')
                        .setDescription(`${member}, sunucumuza hoş geldin!`)
                        .setThumbnail(member.user.displayAvatarURL())
                        .addFields(
                            { name: 'Üye Sayısı', value: `${guild.memberCount}`, inline: true },
                            { name: 'Hesap Kurulum', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }
                        )
                        .setFooter({ text: `ID: ${member.id}` })
                        .setTimestamp();

                    await channel.send({ embeds: [embed] });
                }
            }

            // Otomatik rol ver
            const otoRolId = db.getSetting('oto_rol');
            if (otoRolId) {
                const role = guild.roles.cache.get(otoRolId);
                if (role) {
                    const botMember = guild.members.me;
                    if (botMember.roles.highest.position > role.position) {
                        await member.roles.add(role);
                    }
                }
            }

            // Sayaç güncelle
            const sayacKanalId = db.getSetting('sayac_kanali');
            const sayacHedef = db.getSetting('sayac_hedef');

            if (sayacKanalId && sayacHedef) {
                const channel = guild.channels.cache.get(sayacKanalId);
                if (channel && channel.isTextBased()) {
                    const kalan = parseInt(sayacHedef) - guild.memberCount;
                    const setName = `🎯 ${kalan} kişi daha ${sayacHedef} üye hedefine!`;
                    
                    if (channel.isVoiceBased()) {
                        await channel.setName(setName);
                    } else {
                        await channel.setTopic(setName);
                    }
                }
            }

        } catch (error) {
            console.error('GuildMemberAdd hatası:', error);
        }
    }
};
