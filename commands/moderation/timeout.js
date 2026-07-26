const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const ms = require('ms');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('timeout')
        .setDescription('Bir kullanıcıyı belirtilen süre kadar susturur.')
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Susturulacak kullanıcı')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('süre')
                .setDescription('Süre (örn: 1m, 1h, 1d)')
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName('sebep')
                .setDescription('Susturma sebebi')
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    async execute(interaction, client) {
        const user = interaction.options.getUser('kullanıcı');
        const durationStr = interaction.options.getString('süre');
        const reason = interaction.options.getString('sebep') || 'Belirtilmemiş';
        const member = await interaction.guild.members.fetch(user.id).catch(() => null);

        if (!member) {
            return interaction.reply({ content: '❌ Bu kullanıcı sunucuda bulunamadı!', ephemeral: true });
        }

        const duration = ms(durationStr);
        if (!duration || duration < 60000 || duration > 2419200000) {
            return interaction.reply({ content: '❌ Süre 1 dakika ile 28 gün arasında olmalıdır! (örn: 1m, 1h, 1d)', ephemeral: true });
        }

        if (member.roles.highest.position >= interaction.member.roles.highest.position) {
            return interaction.reply({ content: '❌ Bu kullanıcıya işlem uygulayamazsınız!', ephemeral: true });
        }

        if (!member.moderatable) {
            return interaction.reply({ content: '❌ Bu kullanıcı susturulamaz!', ephemeral: true });
        }

        try {
            await member.timeout(duration, `${reason} | Yetkili: ${interaction.user.tag}`);

            const embed = new EmbedBuilder()
                .setColor('#ff6600')
                .setTitle('🔇 Kullanıcı Susturuldu')
                .addFields(
                    { name: 'Kullanıcı', value: `${user.tag} (${user.id})`, inline: true },
                    { name: 'Yetkili', value: `${interaction.user.tag}`, inline: true },
                    { name: 'Süre', value: durationStr, inline: true },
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

            // Veritabanına kaydet
            client.db.addMute(user.id, interaction.guild.id, interaction.user.id, reason, duration);

            // Anti-nuke log
            client.db.logAction(interaction.guild.id, interaction.user.id, 'timeout', 'user', user.id);

            await interaction.reply({ content: `✅ ${user.tag} kullanıcısı ${durationStr} süreyle susturuldu!`, ephemeral: true });
        } catch (error) {
            console.error('Timeout hatası:', error);
            await interaction.reply({ content: '❌ Susturma işlemi sırasında bir hata oluştu!', ephemeral: true });
        }
    }
};
