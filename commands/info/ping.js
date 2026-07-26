const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Botun gecikme süresini gösterir.'),

    async execute(interaction, client) {
        const sent = await interaction.reply({ content: '📊 Hesaplanıyor...', fetchReply: true });
        
        const ping = sent.createdTimestamp - interaction.createdTimestamp;
        const apiPing = Math.round(client.ws.ping);

        const embed = new EmbedBuilder()
            .setColor('#00ff00')
            .setTitle('🏓 Pong!')
            .addFields(
                { name: 'Bot Gecikmesi', value: `${ping}ms`, inline: true },
                { name: 'API Gecikmesi', value: `${apiPing}ms`, inline: true }
            )
            .setFooter({ text: `Discord WebSocket: ${apiPing}ms` })
            .setTimestamp();

        await interaction.editReply({ content: null, embeds: [embed] });
    }
};
