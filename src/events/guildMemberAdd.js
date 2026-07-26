const { Events, EmbedBuilder } = require('discord.js');

module.exports = {
    name: Events.GuildMemberAdd,
    once: false,
    async execute(member, client) {
        const guildId = member.guild.id;
        
        // Log kanalını al
        const stmt = client.db.prepare('SELECT log_channel_id FROM guild_settings WHERE guild_id = ?');
        const result = stmt.get(guildId);
        
        if (!result || !result.log_channel_id) return;
        
        const logChannel = await member.guild.channels.fetch(result.log_channel_id).catch(() => null);
        if (!logChannel) return;

        // Kullanıcı hesap oluşturma tarihi
        const accountCreatedAt = member.user.createdAt.toLocaleString('tr-TR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('📥 Sunucuya Katıldı')
            .addFields(
                { name: '👤 Kullanıcı', value: `${member.user.tag} (${member.id})`, inline: true },
                { name: '📅 Hesap Oluşturulma', value: accountCreatedAt, inline: true },
                { name: '🔢 Sıra Numarası', value: `#${member.guild.memberCount}. üye`, inline: true }
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setFooter({ text: `ID: ${member.id}` })
            .setTimestamp();

        await logChannel.send({ embeds: [embed] });
    }
};
