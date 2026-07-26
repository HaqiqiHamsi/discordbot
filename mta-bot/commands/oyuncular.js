const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('oyuncular')
        .setDescription('Sunucudaki oyuncu listesini gösterir'),
    
    async execute(interaction) {
        const serverIP = process.env.MTA_SERVER_IP;
        const serverPort = process.env.MTA_SERVER_PORT;
        
        await interaction.deferReply();

        try {
            // MTA sunucu API'sinden oyuncu bilgilerini al
            const response = await axios.get(`http://${serverIP}:${serverPort}/players.json`, { timeout: 5000 });
            const players = response.data;

            if (!players || players.length === 0) {
                const embed = new EmbedBuilder()
                    .setColor(0xFFA500)
                    .setTitle('🎮 Oyuncu Listesi')
                    .setDescription('Sunucuda şu anda hiç oyuncu yok.')
                    .setTimestamp();
                
                return await interaction.editReply({ embeds: [embed] });
            }

            // Oyuncu listesini formatla (ilk 10 oyuncu)
            const playerList = players.slice(0, 10).map((player, index) => {
                return `${index + 1}. **${player.name || 'Bilinmeyen'}** - ${player.ping || 0}ms`;
            }).join('\n');

            const embed = new EmbedBuilder()
                .setColor(0x00FF00)
                .setTitle('🎮 Aktif Oyuncular')
                .setDescription(playerList)
                .addFields(
                    { name: 'Toplam Oyuncu', value: `${players.length}`, inline: true },
                    { name: 'Sunucu', value: `\`${serverIP}:${serverPort}\``, inline: true }
                )
                .setFooter({ text: 'İlk 10 oyuncu gösteriliyor' })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            const embed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Hata')
                .setDescription('Oyuncu listesi alınamadı. Sunucu kapalı olabilir.')
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        }
    }
};
