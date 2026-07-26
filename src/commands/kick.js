const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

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
        ),
    
    async execute(interaction, client) {
        // Yetki kontrolü - Kick yetkisi gerekli
        if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers)) {
            return interaction.reply({
                content: '❌ Bu komutu kullanmak için üyeleri atma yetkiniz olmalı!',
                ephemeral: true
            });
        }

        const target = interaction.options.getUser('kullanıcı');
        const reason = interaction.options.getString('sebep') || 'Belirtilmemiş';

        // Kendini kickleme engelleme
        if (target.id === interaction.user.id) {
            return interaction.reply({
                content: '❌ Kendinizi atamazsınız!',
                ephemeral: true
            });
        }

        // Botu kickleme engelleme
        if (target.id === client.user.id) {
            return interaction.reply({
                content: '❌ Beni atamazsınız!',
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
                content: '❌ Sizden yüksek veya eşit yetkiye sahip birini atamazsınız!',
                ephemeral: true
            });
        }

        if (!member.kickable) {
            return interaction.reply({
                content: '❌ Bu kullanıcıyı atamıyorum!',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            // Kick işlemi
            await member.kick(`${reason} | Yetkili: ${interaction.user.tag}`);

            // Log kanalına gönder
            const logChannelId = getLogChannel(client.db, interaction.guild.id);
            if (logChannelId) {
                const logChannel = await interaction.guild.channels.fetch(logChannelId).catch(() => null);
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setColor('#FFA500')
                        .setTitle('👢 Kullanıcı Atıldı')
                        .addFields(
                            { name: '👤 Atılan', value: `${target.tag} (${target.id})`, inline: true },
                            { name: '🛡️ Yetkili', value: `${interaction.user.tag}`, inline: true },
                            { name: '📝 Sebep', value: reason, inline: false }
                        )
                        .setTimestamp();
                    await logChannel.send({ embeds: [logEmbed] });
                }
            }

            const embed = new EmbedBuilder()
                .setColor('#FFA500')
                .setTitle('✅ Kullanıcı Atıldı')
                .addFields(
                    { name: '👤 Atılan', value: `${target.tag}`, inline: true },
                    { name: '📝 Sebep', value: reason, inline: true }
                )
                .setFooter({ text: `Yetkili: ${interaction.user.tag}` })
                .setTimestamp();

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Kick hatası:', error);
            await interaction.editReply({
                content: '❌ Atma işlemi sırasında bir hata oluştu!'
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
