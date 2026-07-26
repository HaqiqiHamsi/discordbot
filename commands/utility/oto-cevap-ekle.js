const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('oto-cevap-ekle')
        .setDescription('Otomatik yanıt ekler. Belirli bir kelime yazıldığında bot yanıt verir.')
        .addStringOption(option =>
            option.setName('tetikleyici')
                .setDescription('Tetikleyici kelime veya ifade')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('yanıt')
                .setDescription('Botun vereceği yanıt')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction, client) {
        const trigger = interaction.options.getString('tetikleyici');
        const response = interaction.options.getString('yanıt');

        if (trigger.length > 50 || response.length > 2000) {
            return interaction.reply({ content: '❌ Tetikleyici en fazla 50, yanıt en fazla 2000 karakter olabilir!', ephemeral: true });
        }

        try {
            client.db.addAutoResponse(interaction.guild.id, trigger, response);

            await interaction.reply({ 
                content: `✅ Otomatik yanıt eklendi!\n🔹 **Tetikleyici:** \`${trigger}\`\n🔹 **Yanıt:** ${response}`, 
                ephemeral: true 
            });
        } catch (error) {
            console.error('Oto-cevap ekleme hatası:', error);
            await interaction.reply({ content: '❌ Otomatik yanıt eklenirken bir hata oluştu!', ephemeral: true });
        }
    }
};
