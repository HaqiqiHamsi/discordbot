const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('log-ayarla')
        .setDescription('Mod eylemlerinin atılacağı log kanalını belirler.')
        .addChannelOption(option =>
            option.setName('kanal')
                .setDescription('Log kanalı')
                .setRequired(true)
                .addChannelTypes(0) // Text channel
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction, client) {
        const channel = interaction.options.getChannel('kanal');

        if (channel.type !== 0) {
            return interaction.reply({ content: '❌ Lütfen bir metin kanalı seçin!', ephemeral: true });
        }

        try {
            client.db.setSetting(interaction.guild.id, 'log_channel', channel.id);

            await interaction.reply({ 
                content: `✅ Log kanalı ${channel} olarak ayarlandı! Tüm moderasyon işlemleri bu kanala kaydedilecek.`, 
                ephemeral: true 
            });
        } catch (error) {
            console.error('Log ayarlama hatası:', error);
            await interaction.reply({ content: '❌ Log kanalı ayarlanırken bir hata oluştu!', ephemeral: true });
        }
    }
};
