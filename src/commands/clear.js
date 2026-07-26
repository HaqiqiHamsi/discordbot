const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('clear')
        .setDescription('Kanalda belirli sayıda mesajı siler.')
        .addIntegerOption(option =>
            option.setName('miktar')
                .setDescription('Silinecek mesaj sayısı (1-100)')
                .setMinValue(1)
                .setMaxValue(100)
                .setRequired(true)
        )
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Sadece bu kullanıcının mesajlarını sil (opsiyonel)')
                .setRequired(false)
        ),
    
    async execute(interaction, client) {
        // Yetki kontrolü - Mesaj yönetimi yetkisi gerekli
        if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return interaction.reply({
                content: '❌ Bu komutu kullanmak için mesajları yönetme yetkiniz olmalı!',
                ephemeral: true
            });
        }

        const amount = interaction.options.getInteger('miktar');
        const targetUser = interaction.options.getUser('kullanıcı');

        await interaction.deferReply({ ephemeral: true });

        try {
            const channel = interaction.channel;
            
            // Kanal izinlerini kontrol et
            if (!channel.isTextBased()) {
                return interaction.editReply({
                    content: '❌ Bu komut sadece metin kanallarında kullanılabilir!'
                });
            }

            let messages;
            
            if (targetUser) {
                // Sadece belirli bir kullanıcının mesajlarını sil
                const collected = await channel.messages.fetch({ limit: 100 });
                const filtered = collected.filter(msg => msg.author.id === targetUser.id && !msg.pinned).first(amount);
                
                if (filtered.size === 0) {
                    return interaction.editReply({
                        content: `❌ ${targetUser.tag} kullanıcısının son ${amount} mesajı bulunamadı!`
                    });
                }

                await channel.bulkDelete(filtered, true);
                messages = filtered;
            } else {
                // Tüm mesajları sil
                messages = await channel.bulkDelete(amount, true);
            }

            // Log kanalına gönder
            const logChannelId = getLogChannel(client.db, interaction.guild.id);
            if (logChannelId) {
                const logChannel = await interaction.guild.channels.fetch(logChannelId).catch(() => null);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setColor('#FF6347')
                        .setTitle('🗑️ Mesajlar Temizlendi')
                        .addFields(
                            { name: '🛡️ Yetkili', value: `${interaction.user.tag}`, inline: true },
                            { name: '📊 Silinen Mesaj', value: messages.size.toString(), inline: true },
                            { name: '📍 Kanal', value: `${channel.name}`, inline: true },
                            { name: '👤 Hedef Kullanıcı', value: targetUser ? targetUser.tag : 'Tümü', inline: true }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [logEmbed] });
                }
            }

            const embed = new EmbedBuilder()
                .setColor('#FF6347')
                .setTitle('✅ Mesajlar Temizlendi')
                .addFields(
                    { name: '📊 Silinen Mesaj', value: messages.size.toString(), inline: true },
                    { name: '👤 Hedef', value: targetUser ? targetUser.tag : 'Tümü', inline: true }
                )
                .setFooter({ text: `Yetkili: ${interaction.user.tag}` })
                .setTimestamp();

            // Kısa bir süre sonra mesajı sil
            const reply = await interaction.editReply({ embeds: [embed] });
            setTimeout(() => {
                reply.delete().catch(() => {});
            }, 5000);

        } catch (error) {
            console.error('Clear hatası:', error);
            
            // 14 günden eski mesajlar silinemez hatası
            if (error.code === 50034) {
                await interaction.editReply({
                    content: '❌ 14 günden eski mesajlar silinemez! Daha az mesaj seçmeyi deneyin.'
                });
            } else {
                await interaction.editReply({
                    content: '❌ Mesaj silme işlemi sırasında bir hata oluştu!'
                });
            }
        }
    }
};

// Yardımcı fonksiyon
function getLogChannel(db, guildId) {
    const stmt = db.prepare('SELECT log_channel_id FROM guild_settings WHERE guild_id = ?');
    const result = stmt.get(guildId);
    return result ? result.log_channel_id : null;
}
