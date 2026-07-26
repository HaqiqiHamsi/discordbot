const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sayaç')
        .setDescription('Sunucu üye hedef sayacını ayarlar.')
        .addIntegerOption(option =>
            option.setName('hedef')
                .setDescription('Hedef üye sayısı')
                .setRequired(true)
                .setMinValue(1)
        )
        .addChannelOption(option =>
            option.setName('kanal')
                .setDescription('Sayacın gösterileceği kanal (isteğe bağlı)')
                .setRequired(false)
                .addChannelTypes(2) // Voice channel
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction, client) {
        const hedef = interaction.options.getInteger('hedef');
        const kanal = interaction.options.getChannel('kanal');

        try {
            client.db.setSetting(interaction.guild.id, 'counter_target', hedef);
            
            if (kanal) {
                client.db.setSetting(interaction.guild.id, 'counter_channel', kanal.id);
            }

            const currentMembers = interaction.guild.memberCount;
            const remaining = hedef - currentMembers;

            let message = `✅ Sayaç ayarlandı!\n🎯 Hedef: ${hedef} üye\n👥 Mevcut: ${currentMembers} üye\n`;
            
            if (remaining > 0) {
                message += `📊 Kalan: ${remaining} üye`;
            } else {
                message += `🎉 Hedefe ulaşıldı!`;
            }

            if (kanal) {
                message += `\n🔊 Ses kanalı: ${kanal.name}`;
            }

            await interaction.reply({ content: message, ephemeral: true });
        } catch (error) {
            console.error('Sayaç ayarlama hatası:', error);
            await interaction.reply({ content: '❌ Sayaç ayarlanırken bir hata oluştu!', ephemeral: true });
        }
    }
};
