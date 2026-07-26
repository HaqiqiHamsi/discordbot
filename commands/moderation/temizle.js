const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('temizle')
        .setDescription('Kanaldeki son X adet mesajı siler.')
        .addIntegerOption(option =>
            option.setName('miktar')
                .setDescription('Silinecek mesaj sayısı (1-100)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100)
        )
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Belirli bir kullanıcının mesajlarını sil')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction, client) {
        const amount = interaction.options.getInteger('miktar');
        const targetUser = interaction.options.getUser('kullanıcı');

        try {
            const messages = await interaction.channel.messages.fetch({ limit: amount });
            
            let messagesToDelete = messages;
            if (targetUser) {
                messagesToDelete = messages.filter(msg => msg.author.id === targetUser.id);
            }

            // 14 günden eski mesajlar silinemez
            const now = Date.now();
            messagesToDelete = messagesToDelete.filter(msg => (now - msg.createdTimestamp) < 1209600000);

            if (messagesToDelete.size === 0) {
                return interaction.reply({ content: '❌ Silinecek mesaj bulunamadı! (14 günden eski mesajlar silinemez)', ephemeral: true });
            }

            await interaction.channel.bulkDelete(messagesToDelete, true);

            const embed = new EmbedBuilder()
                .setColor('#0099ff')
                .setTitle('🧹 Mesajlar Temizlendi')
                .addFields(
                    { name: 'Silinen Mesaj Sayısı', value: `${messagesToDelete.size}`, inline: true },
                    { name: 'Yetkili', value: `${interaction.user.tag}`, inline: true }
                );
            
            if (targetUser) {
                embed.addFields({ name: 'Hedef Kullanıcı', value: `${targetUser.tag}`, inline: true });
            }

            embed.setTimestamp();

            // Log kanalına gönder
            const logChannelId = client.db.getSetting(interaction.guild.id, 'log_channel');
            if (logChannelId) {
                const logChannel = await interaction.guild.channels.fetch(logChannelId).catch(() => null);
                if (logChannel) {
                    await logChannel.send({ embeds: [embed] });
                }
            }

            // Anti-nuke log
            client.db.logAction(interaction.guild.id, interaction.user.id, 'clear', 'channel', interaction.channel.id);

            const reply = await interaction.reply({ content: `✅ ${messagesToDelete.size} mesaj başarıyla silindi!`, ephemeral: true });
            
            // 5 saniye sonra sil
            setTimeout(() => reply.delete().catch(() => {}), 5000);
        } catch (error) {
            console.error('Temizle hatası:', error);
            await interaction.reply({ content: '❌ Mesaj silme işlemi sırasında bir hata oluştu!', ephemeral: true });
        }
    }
};
