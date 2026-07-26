const { Events, EmbedBuilder } = require('discord.js');
const db = require('../utils/database');

module.exports = {
    name: Events.GuildMemberRemove,
    once: false,
    async execute(member) {
        try {
            const guild = member.guild;

            // Çıkış logu
            const logChannelId = db.getSetting('log_kanali');
            if (logChannelId) {
                const logChannel = guild.channels.cache.get(logChannelId);
                if (logChannel && logChannel.isTextBased()) {
                    const embed = new EmbedBuilder()
                        .setColor(0xff6b6b)
                        .setTitle('👋 Üye Ayrıldı')
                        .setDescription(`${member.user.tag} sunucudan ayrıldı.`)
                        .setThumbnail(member.user.displayAvatarURL())
                        .addFields(
                            { name: 'Katılım Tarihi', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:F>`, inline: true },
                            { name: 'Hesap Yaşı', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
                            { name: 'Roller', value: member.roles.cache.filter(r => r.id !== guild.id).map(r => r.name).join(', ') || 'Yok', inline: false }
                        )
                        .setFooter({ text: `ID: ${member.id}` })
                        .setTimestamp();

                    await logChannel.send({ embeds: [embed] });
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
            console.error('GuildMemberRemove hatası:', error);
        }
    }
};
