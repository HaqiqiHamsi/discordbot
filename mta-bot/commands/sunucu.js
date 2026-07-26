const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sunucu')
        .setDescription('MTA sunucu durumunu kontrol eder'),
    async execute(interaction) {
        const serverIP = process.env.MTA_SERVER_IP;
        const serverPort = process.env.MTA_SERVER_PORT;
        
        await interaction.deferReply();

        try {
            // MTA sunucu bilgilerini al (mtasa-master API veya benzeri)
            // Gerçek MTA sunucusu için appropriate API kullanılmalı
            // Bu örnek genel bir HTTP isteği yapar, MTA için özel API gerekir
            
            // MTA sunucu sorgulama için örnek (gerçek implementasyon sunucu tipine göre değişir)
            const response = await axios.get(`http://${serverIP}:${serverPort}/info.json`, { timeout: 5000 });
            const serverInfo = response.data;

            const embed = new EmbedBuilder()
                .setColor(0x00FF00)
                .setTitle('🎮 MTA Sunucu Durumu: AKTİF')
                .setDescription(`Sunucu çevrimiçi ve oyunculara açık!`)
                .addFields(
                    { name: 'IP Adresi', value: `\`${serverIP}:${serverPort}\``, inline: true },
                    { name: 'Oyuncular', value: `${serverInfo.players || 0}/${serverInfo.maxplayers || 100}`, inline: true },
                    { name: 'Sunucu Adı', value: serverInfo.name || 'MTA Sunucusu', inline: false }
                )
                .setTimestamp()
                .setFooter({ text: 'MTA Sunucu Kontrol' });

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            // Sunucu kapalı veya erişilemiyor
            const embed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Sunucu Durumu: KAPALI')
                .setDescription('**Sunucu Kapalı!**\n\nSunucu şu anda çevrimdışı veya bakımda.')
                .addFields(
                    { name: 'IP Adresi', value: `\`${serverIP}:${serverPort}\``, inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        }
    }
};
