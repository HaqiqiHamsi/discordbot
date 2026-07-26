const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Bir kullanıcıyı sunucudan atar')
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
    
    async execute(interaction) {
        // Yetki kontrolü
        if (!interaction.member.permissions.has(PermissionFlagsBits.KickMembers)) {
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Yetki Hatası')
                .setDescription('Bu komutu kullanmak için **Üyeleri At** yetkisine sahip olmalısın!')
                .setTimestamp();
            
            return interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }

        const targetUser = interaction.options.getUser('kullanıcı');
        const reason = interaction.options.getString('sebep') || 'Belirtilmemiş';

        const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
        
        if (!targetMember) {
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Hata')
                .setDescription('Bu kullanıcı sunucuda bulunamadı!')
                .setTimestamp();
            
            return interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }

        if (!targetMember.kickable) {
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Hata')
                .setDescription('Bu kullanıcıyı atamam! (Daha yüksek yetkiye sahip olabilir)')
                .setTimestamp();
            
            return interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }

        await interaction.deferReply();

        try {
            await targetMember.kick(`${reason} - Yetkili: ${interaction.user.tag}`);

            const successEmbed = new EmbedBuilder()
                .setColor(0x00FF00)
                .setTitle('👢 Kullanıcı Atıldı')
                .addFields(
                    { name: 'Atılan Kullanıcı', value: `${targetUser.tag}`, inline: true },
                    { name: 'ID', value: targetUser.id, inline: true },
                    { name: 'Sebep', value: reason, inline: false },
                    { name: 'Yetkili', value: interaction.user.tag, inline: true }
                )
                .setTimestamp()
                .setThumbnail(targetUser.displayAvatarURL());

            await interaction.editReply({ embeds: [successEmbed] });

            // Log kanalına gönder
            const logChannelId = process.env.MOD_LOG_CHANNEL_ID;
            if (logChannelId) {
                const logChannel = interaction.guild.channels.cache.get(logChannelId);
                if (logChannel && logChannel.isTextBased()) {
                    const logEmbed = new EmbedBuilder()
                        .setColor(0xFFA500)
                        .setTitle('👢 Kick İşlemi')
                        .addFields(
                            { name: 'Atılan', value: `${targetUser.tag} (${targetUser.id})` },
                            { name: 'Yetkili', value: `${interaction.user.tag} (${interaction.user.id})` },
                            { name: 'Sebep', value: reason }
                        )
                        .setTimestamp();
                    
                    await logChannel.send({ embeds: [logEmbed] });
                }
            }

        } catch (error) {
            console.error('Kick hatası:', error);
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Hata')
                .setDescription('Kullanıcı atılırken bir hata oluştu!')
                .setTimestamp();
            
            await interaction.editReply({ embeds: [errorEmbed] });
        }
    }
};
