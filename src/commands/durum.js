const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const GameDig = require('gamedig');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('durum')
        .setDescription('MTA sunucusunun durumunu kontrol eder.'),
    
    async execute(interaction) {
        const serverIp = process.env.MTA_SERVER_IP;
        const serverPort = parseInt(process.env.MTA_SERVER_PORT);
        
        if (!serverIp || !serverPort) {
            return interaction.reply({
                content: '⚠️ Sunucu bilgileri ayarlanmamış! Lütfen `.env` dosyasını kontrol edin.',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            const state = await GameDig.query({
                type: 'mtasa',
                host: serverIp,
                port: serverPort
            });

            // Bakım modu kontrolü - Bot sahibi hariç kimse IP göremez
            const botOwnerId = process.env.BOT_OWNER_ID;
            if (interaction.client.maintenanceMode && interaction.user.id !== botOwnerId) {
                const maintenanceEmbed = new EmbedBuilder()
                    .setColor('#FFA500')
                    .setTitle('🔧 Sunucu Bakımda')
                    .setDescription('Sunucu şu anda bakım modunda. Lütfen daha sonra tekrar deneyin.')
                    .setFooter({ text: 'MTA Sunucu Durum Botu' })
                    .setTimestamp();
                
                return interaction.editReply({ embeds: [maintenanceEmbed] });
            }

            // Oyuncu listesini hazırla
            let playerList = 'Yok';
            if (state.players && state.players.length > 0) {
                playerList = state.players.slice(0, 10).map(p => `• ${p.name}`).join('\n');
                if (state.players.length > 10) {
                    playerList += `\n... ve ${state.players.length - 10} oyuncu daha`;
                }
            }

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('🎮 MTA Sunucu Durumu')
                .addFields(
                    { name: '📌 Durum', value: '✅ Aktif', inline: true },
                    { name: '👥 Oyuncular', value: `${state.players.length}/${state.maxplayers}`, inline: true },
                    { name: '🌍 Harita', value: state.map || 'Bilinmiyor', inline: true },
                    { name: '📟 Sunucu İsmi', value: state.name, inline: false },
                    { name: '🌐 IP Adresi', value: `\`${serverIp}:${serverPort}\``, inline: false },
                    { name: '👨‍👩‍👧‍👦 Oyuncu Listesi', value: playerList, inline: false }
                )
                .setFooter({ text: `Son güncelleme: ${new Date().toLocaleString('tr-TR')}` })
                .setTimestamp();

            // Bot sahibi ise ek bilgi göster
            if (interaction.user.id === botOwnerId) {
                embed.addFields({
                    name: '🔧 Bakım Modu',
                    value: interaction.client.maintenanceMode ? '🟢 Açık' : '🔴 Kapalı',
                    inline: true
                });
            }

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Sunucu sorgulama hatası:', error);
            
            const errorEmbed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Sunucu Kapalı!')
                .setDescription('MTA sunucusuna bağlanılamadı. Sunucu kapalı olabilir veya internet bağlantısı yok.')
                .setFooter({ text: 'MTA Sunucu Durum Botu' })
                .setTimestamp();

            await interaction.editReply({ embeds: [errorEmbed] });
        }
    }
};
