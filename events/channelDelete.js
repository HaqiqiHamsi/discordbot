const { Events, ChannelType, EmbedBuilder } = require('discord.js');
const db = require('../utils/database');

module.exports = {
    name: Events.ChannelDelete,
    once: false,
    async execute(channel) {
        if (channel.type === ChannelType.DM) return;

        try {
            const guild = channel.guild;
            
            // Son audit log'u kontrol et
            const fetchedLogs = await guild.fetchAuditLogs({
                limit: 1,
                type: 12 // Kanal silme
            });

            const deleteLog = fetchedLogs.entries.first();
            if (!deleteLog) return;

            const { executor, target } = deleteLog;
            
            // Bot veya kendi sildiyse işlem yapma
            if (executor.bot) return;
            if (target?.id === channel.id && executor.id === guild.ownerId) return;

            // Bot sahibini koru
            const ownerId = process.env.OWNER_ID;
            if (executor.id === ownerId) return;

            // Yetkili değilse veya yüksek yetkiliyse işlem yapma
            const botMember = guild.members.me;
            const executorMember = await guild.members.fetch(executor.id);

            if (botMember.roles.highest.position <= executorMember.roles.highest.position) {
                return; // Bot daha düşük yetkide, müdahale edemez
            }

            // Log kanalına bildirim gönder
            const logChannelId = db.getSetting('log_kanali');
            if (logChannelId) {
                const logChannel = guild.channels.cache.get(logChannelId);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor(0xff0000)
                        .setTitle('🛡️ KANAL SİLİNDİ!')
                        .setDescription(`Bir kanal silindi ve guard sistemi devrede!`)
                        .addFields(
                            { name: 'Silinen Kanal', value: `#${channel.name} (${channel.id})`, inline: true },
                            { name: 'Silen Kişi', value: `${executor.tag}`, inline: true },
                            { name: 'Kanal Türü', value: `${ChannelType[channel.type]}`, inline: true },
                            { name: 'Durum', value: 'Guard koruması aktif - Yetkili cezalandırılacak', inline: false }
                        )
                        .setFooter({ text: `ID: ${channel.id}` })
                        .setTimestamp();

                    await logChannel.send({ embeds: [embed] });
                }
            }

            // Guardianın rollerini al (cezalandırma)
            try {
                await executorMember.setRoles([]);
                
                const punishEmbed = new EmbedBuilder()
                    .setColor(0xff0000)
                    .setTitle('⚠️ GUARD CEZASI')
                    .setDescription(`${executor.tag} yetkileri alındı!`)
                    .addFields(
                        { name: 'Sebep', value: 'Yetkisiz kanal silme', inline: true },
                        { name: 'Silinen Kanal', value: `#${channel.name}`, inline: true }
                    )
                    .setTimestamp();

                if (logChannelId) {
                    const logChannel = guild.channels.cache.get(logChannelId);
                    if (logChannel) {
                        await logChannel.send({ embeds: [punishEmbed] });
                    }
                }
            } catch (error) {
                console.error('Guard cezası hatası:', error);
            }

        } catch (error) {
            console.error('ChannelDelete hatası:', error);
        }
    }
};
