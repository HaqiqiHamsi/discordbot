const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Bir kullanıcıyı sunucudan yasaklar.')
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Yasaklanacak kullanıcı')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('sebep')
                .setDescription('Yasaklama sebebi')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction, client) {
        const user = interaction.options.getUser('kullanıcı');
        const reason = interaction.options.getString('sebep') || 'Belirtilmemiş';
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        // Yetki kontrolü
        if (!member) {
            return interaction.reply({ content: '❌ Bu kullanıcı sunucuda bulunamadı!', ephemeral: true });
        }

        if (member.roles.highest.position >= interaction.member.roles.highest.position) {
            return interaction.reply({ content: '❌ Bu kullanıcıya işlem uygulayamazsınız! Rolünüz daha yüksek veya eşit olmalı.', ephemeral: true });
        }

        if (!member.bannable) {
            return interaction.reply({ content: '❌ Bu kullanıcı banlanamaz!', ephemeral: true });
        }

        try {
            await member.ban({ reason: `${reason} | Yetkili: ${interaction.user.tag}` });

            const embed = new EmbedBuilder()
                .setColor('#ff0000')
                .setTitle('🔨 Kullanıcı Yasaklandı')
                .addFields(
                    { name: 'Kullanıcı', value: `${user.tag} (${user.id})`, inline: true },
                    { name: 'Yetkili', value: `${interaction.user.tag}`, inline: true },
                    { name: 'Sebep', value: reason, inline: false }
                )
                .setTimestamp();

            // Log kanalına gönder
            const logChannelId = client.db.getSetting(interaction.guild.id, 'log_channel');
            if (logChannelId) {
                const logChannel = await interaction.guild.channels.fetch(logChannelId).catch(() => null);
                if (logChannel) {
                    await logChannel.send({ embeds: [embed] });
                }
            }

            // Anti-nuke log
            client.db.logAction(interaction.guild.id, interaction.user.id, 'ban', 'user', user.id);

            await interaction.reply({ content: `✅ ${user.tag} başarıyla yasaklandı!`, ephemeral: true });
        } catch (error) {
            console.error('Ban hatası:', error);
            await interaction.reply({ content: '❌ Ban işlemi sırasında bir hata oluştu!', ephemeral: true });
        }
    }
};
