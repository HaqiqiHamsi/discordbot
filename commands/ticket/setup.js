const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket-kurulum')
        .setDescription('Ticket sistemini kurar (Roller, Kanallar ve İzinler otomatik ayarlanır).')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(option => 
            option.setName('kategori')
                .setDescription('Ticketların açılacağı kategori')
                .setRequired(true)
        )
        .addRoleOption(option =>
            option.setName('destek-rolü')
                .setDescription('Destek ekibi rolü')
                .setRequired(true)
        )
        .addChannelOption(option =>
            option.setName('log-kanalı')
                .setDescription('Ticket loglarının gönderileceği kanal')
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option.setName('maksimum-bilet')
                .setDescription('Kullanıcı başına maksimum açık bilet sayısı')
                .setMinValue(1)
                .setMaxValue(5)
                .setRequired(false)
        ),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const { guild } = interaction;
        const category = interaction.options.getChannel('kategori');
        const supportRole = interaction.options.getRole('destek-rolü');
        const logChannel = interaction.options.getChannel('log-kanalı');
        const maxTickets = interaction.options.getInteger('maksimum-bilet') || 1;

        try {
            // Ticket ayarlarını veritabanına kaydet
            db.run(`INSERT OR REPLACE INTO ticket_settings (guild_id, ticket_category, support_role, log_channel, max_tickets) VALUES (?, ?, ?, ?, ?)`,
                [guild.id, category.id, supportRole.id, logChannel.id, maxTickets]
            );

            return interaction.editReply({
                content: `✅ **Ticket Sistemi Başarıyla Kuruldu!**\n\n` +
                    `📁 Kategori: ${category}\n` +
                    `🛡️ Destek Rolü: ${supportRole}\n` +
                    `📝 Log Kanalı: ${logChannel}\n` +
                    `🔢 Maksimum Bilet: ${maxTickets}\n\n` +
                    `Şimdi \`/ticket-panel\` komutu ile panel mesajını oluşturabilirsiniz.`
            });

        } catch (error) {
            console.error('Ticket Kurulum Hatası:', error);
            return interaction.editReply({
                content: `❌ Bir hata oluştu: ${error.message}`
            });
        }
    }
};
