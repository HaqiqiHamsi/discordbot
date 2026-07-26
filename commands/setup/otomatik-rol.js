const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('otomatik-rol')
        .setDescription('Sunucuya yeni katılanlara otomatik verilecek rolü ayarlar.')
        .addRoleOption(option =>
            option.setName('rol')
                .setDescription('Otomatik verilecek rol')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

    async execute(interaction, client) {
        const role = interaction.options.getRole('rol');

        // Rol hiyerarşisi kontrolü
        if (role.position >= interaction.member.roles.highest.position) {
            return interaction.reply({ content: '❌ Bu rolü otomatik rol olarak ayarlayamazsınız! Rolünüz daha yüksek veya eşit olmalı.', ephemeral: true });
        }

        if (!role.editable) {
            return interaction.reply({ content: '❌ Bu rol düzenlenemez! Botun rolü bu rolden daha yüksek olmalıdır.', ephemeral: true });
        }

        try {
            client.db.setSetting(interaction.guild.id, 'auto_role', role.id);

            await interaction.reply({ 
                content: `✅ Otomatik rol ${role} olarak ayarlandı! Yeni katılanlara bu rol verilecek.`, 
                ephemeral: true 
            });
        } catch (error) {
            console.error('Otomatik rol ayarlama hatası:', error);
            await interaction.reply({ content: '❌ Otomatik rol ayarlanırken bir hata oluştu!', ephemeral: true });
        }
    }
};
