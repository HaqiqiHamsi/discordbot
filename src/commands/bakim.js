const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('bakim')
        .setDescription('Bakım modunu açıp kapatır (Sadece bot sahibi).')
        .addSubcommand(subcommand =>
            subcommand
                .setName('ac')
                .setDescription('Bakım modunu açar.')
        )
        .addSubcommand(subcommand =>
            subcommand
                .setName('kapat')
                .setDescription('Bakım modunu kapatır.')
        ),
    
    async execute(interaction) {
        const botOwnerId = process.env.BOT_OWNER_ID;
        
        // Sadece bot sahibi kullanabilir
        if (interaction.user.id !== botOwnerId) {
            return interaction.reply({
                content: '❌ Bu komutu sadece bot sahibi kullanabilir!',
                ephemeral: true
            });
        }

        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'ac') {
            interaction.client.maintenanceMode = true;
            
            const embed = new EmbedBuilder()
                .setColor('#FFA500')
                .setTitle('🔧 Bakım Modu Açıldı')
                .setDescription('Sunucu artık bakım modunda. Oyuncular IP adresini göremez.')
                .addFields(
                    { name: 'Durum', value: '🟢 Aktif', inline: true },
                    { name: 'Yetkili', value: interaction.user.tag, inline: true }
                )
                .setFooter({ text: 'MTA Sunucu Durum Botu' })
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });

        } else if (subcommand === 'kapat') {
            interaction.client.maintenanceMode = false;
            
            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ Bakım Modu Kapatıldı')
                .setDescription('Sunucu artık normal modda. Oyuncular IP adresini görebilir.')
                .addFields(
                    { name: 'Durum', value: '🔴 Pasif', inline: true },
                    { name: 'Yetkili', value: interaction.user.tag, inline: true }
                )
                .setFooter({ text: 'MTA Sunucu Durum Botu' })
                .setTimestamp();

            await interaction.reply({ embeds: [embed] });
        }
    }
};
