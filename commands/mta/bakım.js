const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('bakım')
        .setDescription('Bakım modunu açıp kapatır (Sadece bot sahibi).')
        .addBooleanOption(option =>
            option.setName('durum')
                .setDescription('Bakım modunu aç (true) veya kapat (false)')
                .setRequired(true)
        ),

    async execute(interaction, client) {
        // Sadece bot sahibi kullanabilir
        const isOwner = interaction.user.id === client.ownerId || interaction.user.id === process.env.OWNER_ID;
        
        if (!isOwner) {
            return interaction.reply({ content: '❌ Bu komutu sadece bot sahibi kullanabilir!', ephemeral: true });
        }

        const durum = interaction.options.getBoolean('durum');

        try {
            client.db.setSetting(interaction.guild.id, 'maintenance_mode', durum ? 1 : 0);

            const message = durum 
                ? '🔧 **Bakım Modu AÇILDI!**\nSunucu artık bakım modunda. IP adresi sadece bot sahibi tarafından görülebilir.'
                : '✅ **Bakım Modu KAPATILDI!**\nSunucu normal moda döndü. Herkes IP adresini görebilir.';

            await interaction.reply({ content: message, ephemeral: false });

            // Log kanalına gönder
            const logChannelId = client.db.getSetting(interaction.guild.id, 'log_channel');
            if (logChannelId) {
                const { EmbedBuilder } = require('discord.js');
                const logChannel = await interaction.guild.channels.fetch(logChannelId).catch(() => null);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor(durum ? '#ffaa00' : '#00ff00')
                        .setTitle(durum ? '🔧 Bakım Modu Açıldı' : '✅ Bakım Modu Kapatıldı')
                        .addFields(
                            { name: 'Yetkili', value: `${interaction.user.tag}`, inline: true },
                            { name: 'Durum', value: durum ? 'AKTİF' : 'KAPALI', inline: true }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Bakım modu hatası:', error);
            await interaction.reply({ content: '❌ Bakım modu ayarlanırken bir hata oluştu!', ephemeral: true });
        }
    }
};
