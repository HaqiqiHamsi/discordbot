const { Events, EmbedBuilder } = require('discord.js');

module.exports = {
    name: Events.GuildMemberAdd,
    async execute(member, client) {
        const guild = member.guild;
        
        // Log kanalı ID'sini al (önce global'den, yoksa ENV'den)
        const logChannelId = global.entryExitLogChannelId || process.env.ENTRY_EXIT_LOG_CHANNEL_ID;
        if (!logChannelId) return;

        const logChannel = guild.channels.cache.get(logChannelId);
        if (!logChannel || !logChannel.isTextBased()) return;

        const embed = new EmbedBuilder()
            .setColor(0x00FF00)
            .setTitle('📥 Sunucuya Katıldı')
            .setDescription(`${member.user.tag} sunucuya katıldı!`)
            .addFields(
                { name: 'Kullanıcı', value: `${member.user.username}`, inline: true },
                { name: 'ID', value: member.id, inline: true },
                { name: 'Hesap Oluşturulma', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true }
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setFooter({ text: `Toplam Üye: ${guild.memberCount}` })
            .setTimestamp();

        try {
            await logChannel.send({ embeds: [embed] });
        } catch (error) {
            console.error('Giriş logu gönderilemedi:', error);
        }
    }
};
