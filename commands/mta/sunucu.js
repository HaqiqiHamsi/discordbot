const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { GameDig } = require('gamedig');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sunucu')
        .setDescription('MTA sunucusunun durumunu gösterir.')
        .addStringOption(option =>
            option.setName('ip')
                .setDescription('Sunucu IP adresi (opsiyonel, .env\'den alınır)')
                .setRequired(false)
        ),

    async execute(interaction, client) {
        const ip = interaction.options.getString('ip') || process.env.MTA_SERVER_IP;
        
        if (!ip) {
            return interaction.reply({ content: '❌ Sunucu IP adresi belirtilmemiş!', ephemeral: true });
        }

        // Bot sahibi kontrolü için bakım modu
        const isOwner = interaction.user.id === client.ownerId || interaction.user.id === process.env.OWNER_ID;
        const maintenanceMode = client.db.getSetting(interaction.guild.id, 'maintenance_mode');

        try {
            const state = await GameDig.query({
                type: 'mtasa',
                host: ip.split(':')[0],
                port: parseInt(ip.split(':')[1]) || 22003
            });

            // Bakım modunda sadece bot sahibi IP görebilir
            if (maintenanceMode == 1 && !isOwner) {
                const embed = new EmbedBuilder()
                    .setColor('#ffaa00')
                    .setTitle('🔧 MTA Sunucusu - Bakım Modu')
                    .setDescription('Sunucu şu anda bakım modunda. Sadece yetkili kişiler bağlanabilir.')
                    .addFields(
                        { name: 'Oyuncu Sayısı', value: `${state.numplayers}/${state.maxplayers}`, inline: true },
                        { name: 'Harita', value: state.map || 'Bilinmiyor', inline: true }
                    )
                    .setTimestamp();
                
                return interaction.reply({ embeds: [embed] });
            }

            const playerList = state.players.slice(0, 10).map(p => p.name).join('\n') || 'Yok';
            const morePlayers = state.players.length > 10 ? `\n...ve ${state.players.length - 10} kişi daha` : '';

            const embed = new EmbedBuilder()
                .setColor('#00ff00')
                .setTitle('✅ MTA Sunucusu Aktif')
                .addFields(
                    { name: '🌐 IP Adresi', value: `\`${ip}\``, inline: false },
                    { name: '👥 Oyuncular', value: `${state.numplayers}/${state.maxplayers}`, inline: true },
                    { name: '🗺️ Harita', value: state.map || 'Bilinmiyor', inline: true },
                    { name: '🎮 Oyun Modu', value: state.game || 'Bilinmiyor', inline: true },
                    { name: `📋 İlk 10 Oyuncu\n${playerList}${morePlayers}`, value: '​', inline: false }
                )
                .setFooter({ text: `Ping: ${state.ping.toFixed(0)}ms` })
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

            // Oyuncu listesini kanala gönder (ayarlıysa)
            const playerListChannel = client.db.getSetting(interaction.guild.id, 'player_list_channel');
            if (playerListChannel) {
                const channel = await interaction.guild.channels.fetch(playerListChannel).catch(() => null);
                if (channel && channel.isTextBased()) {
                    const listEmbed = new EmbedBuilder()
                        .setColor('#0099ff')
                        .setTitle('🎮 Canlı Oyuncu Listesi')
                        .setDescription(`**IP:** \`${ip}\`\n**Oyuncular:** ${state.numplayers}/${state.maxplayers}`)
                        .addFields({ name: 'Oyuncular', value: state.players.map(p => p.name).join('\n') || 'Yok' })
                        .setTimestamp();
                    
                    await channel.send({ embeds: [listEmbed] }).catch(() => {});
                }
            }

        } catch (error) {
            // Sunucu kapalı
            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('❌ Sunucu Kapalı!')
                .setDescription('MTA sunucusuna bağlanılamadı. Sunucu kapalı olabilir veya yanlış IP adresi girilmiş olabilir.')
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }
    }
};
