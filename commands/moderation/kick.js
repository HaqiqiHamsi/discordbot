const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Bir kullanıcıyı sunucudan atar.')
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Atılacak kullanıcı')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('sebep')
                .setDescription('Atma sebebi')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),

    async execute(interaction, client) {
        const user = interaction.options.getUser('kullanıcı');
        const reason = interaction.options.getString('sebep') || 'Belirtilmemiş';
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: '❌ Bu kullanıcı sunucuda bulunamadı!', ephemeral: true });
        }

        if (member.roles.highest.position >= interaction.member.roles.highest.position) {
            return interaction.reply({ content: '❌ Bu kullanıcıya işlem uygulayamazsınız! Rolünüz daha yüksek veya eşit olmalı.', ephemeral: true });
        }

        if (!member.kickable) {
            return interaction.reply({ content: '❌ Bu kullanıcı atılamaz!', ephemeral: true });
        }

        try {
            await member.kick(`${reason} | Yetkili: ${interaction.user.tag}`);

            const embed = new EmbedBuilder()
                .setColor('#ffaa00')
                .setTitle('👢 Kullanıcı Atıldı')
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
            client.db.logAction(interaction.guild.id, interaction.user.id, 'kick', 'user', user.id);

            await interaction.reply({ content: `✅ ${user.tag} başarıyla atıldı!`, ephemeral: true });
        } catch (error) {
            console.error('Kick hatası:', error);
            await interaction.reply({ content: '❌ Atma işlemi sırasında bir hata oluştu!', ephemeral: true });
        }
    }
};
