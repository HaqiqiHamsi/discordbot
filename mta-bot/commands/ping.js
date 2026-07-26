const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Bot gecikmesini kontrol eder'),
    
    async execute(interaction) {
        const sent = await interaction.reply({ 
            content: '📊 Ping hesaplanıyor...', 
            fetchReply: true 
        });
        
        const ping = sent.createdTimestamp - interaction.createdTimestamp;
        const apiPing = Math.round(interaction.client.ws.ping);

        const embed = new EmbedBuilder()
            .setColor(0x00FF00)
            .setTitle('📊 Bot Gecikmesi')
            .addFields(
                { name: 'Mesaj Gecikmesi', value: `${ping}ms`, inline: true },
                { name: 'API Gecikmesi', value: `${apiPing}ms`, inline: true },
                { name: 'Durum', value: ping < 100 ? '✅ Mükemmel' : ping < 300 ? '🟡 İyi' : '🔴 Yüksek', inline: false }
            )
            .setFooter({ text: `İstek: ${interaction.user.tag}` })
            .setTimestamp();

        await interaction.editReply({ content: null, embeds: [embed] });
    }
};
