const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unban')
        .setDescription('Bir kullanıcının yasağını kaldırır.')
        .addStringOption(option =>
            option.setName('kullanıcı_id')
                .setDescription('Yasağı kaldırılacak kullanıcının ID\'si')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),

    async execute(interaction, client) {
        const userId = interaction.options.getString('kullanıcı_id');

        try {
            const bans = await interaction.guild.bans.fetch();
            const ban = bans.get(userId);

            if (!ban) {
                return interaction.reply({ content: '❌ Bu ID ile yasaklı bir kullanıcı bulunamadı!', ephemeral: true });
            }

            await interaction.guild.members.unban(userId, `Yetkili: ${interaction.user.tag}`);

            await interaction.reply({ content: `✅ ${ban.user.tag} kullanıcısının yasağı kaldırıldı!`, ephemeral: true });

            // Log kanalına gönder
            const logChannelId = client.db.getSetting(interaction.guild.id, 'log_channel');
            if (logChannelId) {
                const { EmbedBuilder } = require('discord.js');
                const logChannel = await interaction.guild.channels.fetch(logChannelId).catch(() => null);
                if (logChannel) {
                    const embed = new EmbedBuilder()
                        .setColor('#00ff00')
                        .setTitle('✅ Yasak Kaldırıldı')
                        .addFields(
                            { name: 'Kullanıcı', value: `${ban.user.tag} (${userId})`, inline: true },
                            { name: 'Yetkili', value: `${interaction.user.tag}`, inline: true }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [embed] });
                }
            }
        } catch (error) {
            console.error('Unban hatası:', error);
            await interaction.reply({ content: '❌ Yasağı kaldırma işlemi sırasında bir hata oluştu!', ephemeral: true });
        }
    }
};
