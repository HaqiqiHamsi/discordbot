const { Events, EmbedBuilder } = require('discord.js');

module.exports = {
    name: Events.GuildMemberRemove,
    once: false,
    async execute(member, client) {
        const guildId = member.guild.id;
        
        // Log kanalını al
        const stmt = client.db.prepare('SELECT log_channel_id FROM guild_settings WHERE guild_id = ?');
        const result = stmt.get(guildId);
        
        if (!result || !result.log_channel_id) return;
        
        const logChannel = await member.guild.channels.fetch(result.log_channel_id).catch(() => null);
        if (!logChannel) return;

        // Sunucuya katılma tarihi
        const joinedAt = member.joinedAt ? member.joinedAt.toLocaleString('tr-TR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }) : 'Bilinmiyor';

        const embed = new EmbedBuilder()
            .setColor('#FF0000')
            .setTitle('📤 Sunucudan Ayrıldı')
            .addFields(
                { name: '👤 Kullanıcı', value: `${member.user.tag} (${member.id})`, inline: true },
                { name: '📅 Katılma Tarihi', value: joinedAt, inline: true },
                { name: '🔢 Sıra Numarası', value: `#${member.guild.memberCount + 1}. üyeydi`, inline: true }
            )
            .setThumbnail(member.user.displayAvatarURL())
            .setFooter({ text: `ID: ${member.id}` })
            .setTimestamp();

        await logChannel.send({ embeds: [embed] });
    }
};
