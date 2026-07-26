const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('top-aktiflik')
        .setDescription('Sunucuda en çok mesaj atan ilk 10 kişiyi gösterir.')
        .addStringOption(option =>
            option.setName('tür')
                .setDescription('Aktiflik türü: mesaj veya ses')
                .setRequired(false)
                .addChoices(
                    { name: 'Mesaj', value: 'message' },
                    { name: 'Ses', value: 'voice' }
                )
        ),

    async execute(interaction, client) {
        const type = interaction.options.getString('tür') || 'message';
        const topUsers = client.db.getTopActivity(interaction.guild.id, type, 10);

        if (topUsers.length === 0) {
            return interaction.reply({ content: '❌ Henüz hiç aktiflik kaydı yok!', ephemeral: true });
        }

        let description = '';
        for (let i = 0; i < topUsers.length; i++) {
            const user = await interaction.guild.members.fetch(topUsers[i].user_id).catch(() => null);
            const userName = user ? user.user.tag : `<${topUsers[i].user_id}>`;
            const score = type === 'message' ? topUsers[i].score : formatVoiceTime(topUsers[i].score);
            description += `**#${i + 1}** ${userName} - ${score}\n`;
        }

        const embed = new EmbedBuilder()
            .setColor('#ffcc00')
            .setTitle(type === 'message' ? '📝 En Çok Mesaj Atanlar' : '🎤 En Çok Seste Kalanlar')
            .setDescription(description)
            .setFooter({ text: `Haftalık/Aylık sıralama` })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};

function formatVoiceTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
        return `${hours}s ${minutes}dk`;
    }
    return `${minutes}dk`;
}
