const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const db = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket-stats')
        .setDescription('Ticket istatistiklerini gösterir')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option => 
            option.setName('kullanıcı')
                .setDescription('İstatistiği gösterilecek kullanıcı (opsiyonel)')
                .setRequired(false)
        ),
    
    async execute(interaction) {
        const user = interaction.options.getUser('kullanıcı');
        const guildId = interaction.guild.id;

        try {
            if (user) {
                // Belirli kullanıcı istatistikleri
                const tickets = db.all(
                    'SELECT * FROM tickets WHERE user_id = ? AND guild_id = ?',
                    [user.id, guildId]
                );

                const closedTickets = tickets.filter(t => t.status === 'closed');
                const openTickets = tickets.filter(t => t.status === 'open');

                const feedbacks = db.all(
                    'SELECT * FROM ticket_feedback WHERE user_id = ?',
                    [user.id]
                );

                const avgRating = feedbacks.length > 0 
                    ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
                    : 'Yok';

                const embed = new EmbedBuilder()
                    .setTitle(`📊 ${user.tag} - Ticket İstatistikleri`)
                    .addFields(
                        { name: 'Toplam Bilet', value: `${tickets.length}`, inline: true },
                        { name: 'Açık Biletler', value: `${openTickets.length}`, inline: true },
                        { name: 'Kapatılan Biletler', value: `${closedTickets.length}`, inline: true },
                        { name: 'Ortalama Puan', value: avgRating, inline: true },
                        { name: 'Toplam Yorum', value: `${feedbacks.length}`, inline: true }
                    )
                    .setColor('#0099ff')
                    .setTimestamp();

                return interaction.reply({ embeds: [embed] });
            } else {
                // Genel sunucu istatistikleri
                const allTickets = db.all('SELECT * FROM tickets WHERE guild_id = ?', [guildId]);
                const openCount = allTickets.filter(t => t.status === 'open').length;
                const closedCount = allTickets.filter(t => t.status === 'closed').length;

                const feedbacks = db.all(
                    'SELECT tf.* FROM ticket_feedback tf JOIN tickets t ON tf.ticket_id = t.id WHERE t.guild_id = ?',
                    [guildId]
                );

                const avgRating = feedbacks.length > 0 
                    ? (feedbacks.reduce((sum, f) => sum + f.rating, 0) / feedbacks.length).toFixed(1)
                    : 'Yok';

                // En çok bilet açanlar
                const topUsers = db.all(
                    `SELECT user_id, COUNT(*) as ticket_count 
                     FROM tickets 
                     WHERE guild_id = ? 
                     GROUP BY user_id 
                     ORDER BY ticket_count DESC 
                     LIMIT 5`,
                    [guildId]
                );

                let topUsersText = '';
                for (let i = 0; i < topUsers.length; i++) {
                    const u = await interaction.client.users.fetch(topUsers[i].user_id).catch(() => null);
                    topUsersText += `${i + 1}. ${u ? u.tag : 'Bilinmeyen'} - ${topUsers[i].ticket_count} bilet\n`;
                }

                const embed = new EmbedBuilder()
                    .setTitle('📊 Sunucu Ticket İstatistikleri')
                    .addFields(
                        { name: 'Toplam Bilet', value: `${allTickets.length}`, inline: true },
                        { name: 'Açık Biletler', value: `${openCount}`, inline: true },
                        { name: 'Kapatılan Biletler', value: `${closedCount}`, inline: true },
                        { name: 'Ortalama Puan', value: avgRating, inline: true },
                        { name: 'Toplam Yorum', value: `${feedbacks.length}`, inline: true },
                        { name: '\u200b', value: '\u200b' },
                        { name: '🏆 En Aktif Kullanıcılar', value: topUsersText || 'Henüz bilet yok' }
                    )
                    .setColor('#0099ff')
                    .setTimestamp();

                return interaction.reply({ embeds: [embed] });
            }
        } catch (error) {
            console.error('Ticket stats hatası:', error);
            return interaction.reply({ content: '❌ Bir hata oluştu: ' + error.message, ephemeral: true });
        }
    }
};
