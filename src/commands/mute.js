const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mute')
        .setDescription('Bir kullanıcıyı belirli bir süre susturur.')
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Susturulacak kullanıcı')
                .setRequired(true)
        )
        .addIntegerOption(option =>
            option.setName('süre')
                .setDescription('Susturma süresi (dakika)')
                .setMinValue(1)
                .setMaxValue(1440) // 24 saat
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('sebep')
                .setDescription('Susturma sebebi')
                .setRequired(false)
        ),
    
    async execute(interaction, client) {
        // Yetki kontrolü - Mute yetkisi gerekli (Moderator veya Manage Roles)
        if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
            return interaction.reply({
                content: '❌ Bu komutu kullanmak için üyeleri susturma yetkiniz olmalı!',
                ephemeral: true
            });
        }

        const target = interaction.options.getUser('kullanıcı');
        const duration = interaction.options.getInteger('süre');
        const reason = interaction.options.getString('sebep') || 'Belirtilmemiş';

        // Kendini mute engelleme
        if (target.id === interaction.user.id) {
            return interaction.reply({
                content: '❌ Kendinizi susturamazsınız!',
                ephemeral: true
            });
        }

        // Botu mute engelleme
        if (target.id === client.user.id) {
            return interaction.reply({
                content: '❌ Beni susturamazsınız!',
                ephemeral: true
            });
        }

        const member = await interaction.guild.members.fetch(target.id).catch(() => null);

        // Üye yoksa veya rol hiyerarşisi uygun değilse
        if (!member) {
            return interaction.reply({
                content: '❌ Kullanıcı sunucuda bulunamadı!',
                ephemeral: true
            });
        }

        if (member.roles.highest.position >= interaction.member.roles.highest.position) {
            return interaction.reply({
                content: '❌ Sizden yüksek veya eşit yetkiye sahip birini susturamazsınız!',
                ephemeral: true
            });
        }

        if (!member.moderatable) {
            return interaction.reply({
                content: '❌ Bu kullanıcıyı susturamıyorum!',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            // Mute süresi hesapla
            const expiresAt = new Date(Date.now() + duration * 60 * 1000);

            // Mute işlemi
            await member.timeout(duration * 60 * 1000, `${reason} | Yetkili: ${interaction.user.tag}`);

            // Veritabanına kaydet
            const stmt = client.db.prepare('INSERT INTO mutes (user_id, guild_id, moderator_id, reason, expires_at) VALUES (?, ?, ?, ?, ?)');
            stmt.run(target.id, interaction.guild.id, interaction.user.id, reason, expiresAt.toISOString());

            // Log kanalına gönder
            const logChannelId = getLogChannel(client.db, interaction.guild.id);
            if (logChannelId) {
                const logChannel = await interaction.guild.channels.fetch(logChannelId).catch(() => null);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setColor('#FFA500')
                        .setTitle('🔇 Kullanıcı Susturuldu')
                        .addFields(
                            { name: '👤 Susturulan', value: `${target.tag} (${target.id})`, inline: true },
                            { name: '🛡️ Yetkili', value: `${interaction.user.tag}`, inline: true },
                            { name: '⏱️ Süre', value: `${duration} dakika`, inline: true },
                            { name: '📝 Sebep', value: reason, inline: false }
                        )
                        .setFooter({ text: `Bitiş: ${expiresAt.toLocaleString('tr-TR')}` })
                        .setTimestamp();
                    await logChannel.send({ embeds: [logEmbed] });
                }
            }

            const embed = new EmbedBuilder()
                .setColor('#FFA500')
                .setTitle('✅ Kullanıcı Susturuldu')
                .addFields(
                    { name: '👤 Susturulan', value: `${target.tag}`, inline: true },
                    { name: '⏱️ Süre', value: `${duration} dakika`, inline: true },
                    { name: '📝 Sebep', value: reason, inline: true }
                )
                .setFooter({ text: `Yetkili: ${interaction.user.tag} | Bitiş: ${expiresAt.toLocaleString('tr-TR')}` })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Mute hatası:', error);
            await interaction.editReply({
                content: '❌ Susturma işlemi sırasında bir hata oluştu!'
            });
        }
    }
};

// Yardımcı fonksiyon
function getLogChannel(db, guildId) {
    const stmt = db.prepare('SELECT log_channel_id FROM guild_settings WHERE guild_id = ?');
    const result = stmt.get(guildId);
    return result ? result.log_channel_id : null;
}
