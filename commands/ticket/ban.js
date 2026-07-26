const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket-ban')
        .setDescription('Kullanıcıyı ticket sisteminden men eder (karalisteye alır).')
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Men edilecek kullanıcı')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('sebep')
                .setDescription('Men sebebi (opsiyonel)')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

    async execute(interaction) {
        const user = interaction.options.getUser('kullanıcı');
        const reason = interaction.options.getString('sebep') || 'Belirtilmedi';

        // Kendini men etmeyi engelle
        if (user.id === interaction.user.id) {
            return interaction.reply({ content: '❌ Kendinizi karalisteye alamazsınız.', ephemeral: true });
        }

        // Botu men etmeyi engelle
        if (user.bot) {
            return interaction.reply({ content: '❌ Botları karalisteye alamazsınız.', ephemeral: true });
        }

        try {
            // Karalisteye ekle
            db.prepare(`INSERT OR REPLACE INTO ticket_blacklist (user_id, reason, added_at) VALUES (?, ?, ?)`).run(
                user.id,
                reason,
                new Date().toISOString()
            );

            // Açık biletleri varsa kapat
            const openTickets = db.prepare(`SELECT channel_id FROM tickets WHERE user_id = ? AND is_closed = 0`).all(user.id);
            
            let closedCount = 0;
            for (const ticket of openTickets) {
                const channel = interaction.guild.channels.cache.get(ticket.channel_id);
                if (channel) {
                    await channel.send({ content: `⚠️ Bu bilet sahibi karalisteye alındığı için kapatılıyor.` });
                    await channel.delete();
                    closedCount++;
                }
            }

            await interaction.reply({
                content: `✅ **${user.tag}** ticket sisteminden men edildi!\n\n**Sebep:** ${reason}\n**Kapatılan Biletler:** ${closedCount}`,
                ephemeral: false
            });

        } catch (error) {
            console.error('Ticket Ban Hatası:', error);
            return interaction.reply({
                content: `❌ Bir hata oluştu: ${error.message}`,
                ephemeral: true
            });
        }
    }
};
