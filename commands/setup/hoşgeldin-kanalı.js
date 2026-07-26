const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('hoşgeldin-kanalı')
        .setDescription('Yeni gelen üyelere karşılama mesajının gideceği kanalı ayarlar.')
        .addChannelOption(option =>
            option.setName('kanal')
                .setDescription('Karşılama kanalı')
                .setRequired(true)
                .addChannelTypes(0)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction, client) {
        const channel = interaction.options.getChannel('kanal');

        if (channel.type !== 0) {
            return interaction.reply({ content: '❌ Lütfen bir metin kanalı seçin!', ephemeral: true });
        }

        try {
            client.db.setSetting(interaction.guild.id, 'welcome_channel', channel.id);

            await interaction.reply({ 
                content: `✅ Hoşgeldin kanalı ${channel} olarak ayarlandı! Yeni üyeler bu kanalda karşılanacak.`, 
                ephemeral: true 
            });
        } catch (error) {
            console.error('Hoşgeldin kanalı ayarlama hatası:', error);
            await interaction.reply({ content: '❌ Hoşgeldin kanalı ayarlanırken bir hata oluştu!', ephemeral: true });
        }
    }
};
