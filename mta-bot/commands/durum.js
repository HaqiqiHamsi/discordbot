const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('durum')
        .setDescription('MTA sunucu durumunu kontrol eder (IP sadece yetkililere veya bakım dışı)')
        .addBooleanOption(option =>
            option.setName('gizli')
                .setDescription('Sonucu sadece sen görürsün')
                .setRequired(false)
        ),
    
    async execute(interaction) {
        const serverIP = process.env.MTA_SERVER_IP;
        const serverPort = process.env.MTA_SERVER_PORT;
        const botOwnerId = process.env.BOT_OWNER_ID;
        const isOwner = interaction.user.id === botOwnerId;
        
        // Bakım modu kontrolü
        const bakimAktif = global.bakimModu || false;
        
        await interaction.deferReply({ ephemeral: interaction.options.getBoolean('gizli') || false });

        try {
            // MTA sunucu bilgilerini al
            const response = await axios.get(`http://${serverIP}:${serverPort}/info.json`, { timeout: 5000 });
            const serverInfo = response.data;

            // Sunucu aktif
            let description = '';
            let color = 0x00FF00;
            let showIP = true;

            if (bakimAktif && !isOwner) {
                // Bakım modu ve kullanıcı sahip değil
                description = '🔧 **Sunucu Bakımda!**\n\nSunucu şu anda bakım modunda. Sadece yetkililer detaylı bilgi görebilir.';
                color = 0xFFA500;
                showIP = false;
            } else {
                description = '🎮 **Sunucu Aktif!**\n\nSunucu çevrimiçi ve oyunculara açık!';
            }

            const embed = new EmbedBuilder()
                .setColor(color)
                .setTitle(bakimAktif && !isOwner ? '🔧 Bakım Modu' : '✅ Sunucu Durumu: AKTİF')
                .setDescription(description);

            if (showIP) {
                embed.addFields(
                    { name: 'IP Adresi', value: `\`${serverIP}:${serverPort}\``, inline: true },
                    { name: 'Oyuncular', value: `${serverInfo.players || 0}/${serverInfo.maxplayers || 100}`, inline: true },
                    { name: 'Sunucu Adı', value: serverInfo.name || 'MTA Sunucusu', inline: false }
                );
            } else if (!isOwner) {
                embed.addFields(
                    { name: 'Durum', value: 'Bakım modunda - IP gizli', inline: false }
                );
            }

            embed.setTimestamp()
                .setFooter({ text: `İsteyen: ${interaction.user.tag}` });

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            // Sunucu kapalı
            const embed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Sunucu Durumu: KAPALI')
                .setDescription('**Sunucu Kapalı!**\n\nSunucu şu anda çevrimdışı.')
                .addFields(
                    { name: 'IP Adresi', value: bakimAktif && !isOwner ? 'Bakım modunda - Gizli' : `\`${serverIP}:${serverPort}\``, inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });
        }
    }
};
