const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kullanıcı-bilgi')
        .setDescription('Bir kullanıcı hakkında detaylı bilgi gösterir.')
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Bilgisi gösterilecek kullanıcı (isteğe bağlı)')
                .setRequired(false)
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('kullanıcı') || interaction.user;
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: '❌ Bu kullanıcı sunucuda bulunamadı!', ephemeral: true });
        }

        const accountCreated = Math.floor(user.createdTimestamp / 1000);
        const joinedAt = Math.floor(member.joinedTimestamp / 1000);
        
        const roles = member.roles.cache
            .filter(role => role.id !== interaction.guild.id)
            .sort((a, b) => b.position - a.position)
            .map(role => role.toString())
            .slice(0, 10);

        const embed = new EmbedBuilder()
            .setColor(member.displayHexColor || '#0099ff')
            .setTitle(`${user.tag} - Kullanıcı Bilgisi`)
            .setThumbnail(user.displayAvatarURL({ size: 256, dynamic: true }))
            .addFields(
                { name: '👤 Kullanıcı ID', value: user.id, inline: true },
                { name: '📅 Hesap Oluşturulma', value: `<t:${accountCreated}:R>\n<t:${accountCreated}:d>`, inline: true },
                { name: '📥 Sunucuya Katılma', value: `<t:${joinedAt}:R>\n<t:${joinedAt}:d>`, inline: true },
                { name: `🎭 Roller (${roles.length})`, value: roles.length > 0 ? roles.join(', ') : 'Rol yok', inline: false },
                { name: '🔝 En Yüksek Rol', value: member.roles.highest.name, inline: true },
                { name: '🤖 Bot mu?', value: user.bot ? '✅ Evet' : '❌ Hayır', inline: true },
                { name: '⏰ Zaman Aşımı', value: member.isCommunicationDisabled() ? '✅ Aktif' : '❌ Yok', inline: true }
            )
            .setFooter({ text: `İstek: ${interaction.user.tag}` })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
