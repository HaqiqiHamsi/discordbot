const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
const GameDig = require('gamedig');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('oyuncu-listesi')
        .setDescription('Sunucudaki oyuncu listesini bir kanala gönderir.')
        .addChannelOption(option =>
            option.setName('kanal')
                .setDescription('Oyuncu listesinin gönderileceği kanal.')
                .setRequired(true)
        ),
    
    async execute(interaction) {
        const serverIp = process.env.MTA_SERVER_IP;
        const serverPort = parseInt(process.env.MTA_SERVER_PORT);
        const botOwnerId = process.env.BOT_OWNER_ID;
        const targetChannel = interaction.options.getChannel('kanal');

        // Kanal iznini kontrol et
        if (!targetChannel.permissionsFor(interaction.guild.members.me).has(PermissionFlagsBits.SendMessages)) {
            return interaction.reply({
                content: '❌ Bu kanala mesaj gönderme iznim yok!',
                ephemeral: true
            });
        }

        await interaction.deferReply({ ephemeral: true });

        try {
            const state = await GameDig.query({
                type: 'mtasa',
                host: serverIp,
                port: serverPort
            });

            // Bakım modu kontrolü
            if (interaction.client.maintenanceMode && interaction.user.id !== botOwnerId) {
                const maintenanceEmbed = new EmbedBuilder()
                    .setColor('#FFA500')
                    .setTitle('🔧 Sunucu Bakımda')
                    .setDescription('Sunucu şu anda bakım modunda. Oyuncu listesi paylaşılamaz.')
                    .setFooter({ text: 'MTA Sunucu Durum Botu' })
                    .setTimestamp();
                
                return interaction.editReply({ embeds: [maintenanceEmbed] });
            }

            let playerListText = '**👥 Aktif Oyuncular**\n\n';
            
            if (state.players && state.players.length > 0) {
                state.players.forEach((player, index) => {
                    playerListText += `${index + 1}. **${player.name}**\n`;
                });
            } else {
                playerListText += '*Şu anda sunucuda hiç oyuncu yok.*\n';
            }

            playerListText += `\n📊 Toplam: **${state.players.length}/${state.maxplayers}** oyuncu`;

            const embed = new EmbedBuilder()
                .setColor('#0099FF')
                .setTitle('🎮 MTA Sunucu - Oyuncu Listesi')
                .setDescription(playerListText)
                .addFields(
                    { name: '🌍 Harita', value: state.map || 'Bilinmiyor', inline: true },
                    { name: '📟 Sunucu', value: state.name, inline: true }
                )
                .setFooter({ text: `Güncelleme: ${new Date().toLocaleString('tr-TR')}` })
                .setTimestamp();

            // Kanala gönder
            await targetChannel.send({ embeds: [embed] });

            await interaction.editReply({
                content: `✅ Oyuncu listesi başarıyla ${targetChannel} kanalına gönderildi!`
            });

        } catch (error) {
            console.error('Oyuncu listesi hatası:', error);
            
            const errorEmbed = new EmbedBuilder()
                .setColor('#FF0000')
                .setTitle('❌ Hata')
                .setDescription('Sunucuya bağlanılamadı. Sunucu kapalı olabilir.')
                .setFooter({ text: 'MTA Sunucu Durum Botu' })
                .setTimestamp();

            await interaction.editReply({ embeds: [errorEmbed] });
        }
    }
};
