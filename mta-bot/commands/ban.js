const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Bir kullanıcıyı sunucudan yasaklar')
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
    
    async execute(interaction) {
        // Yetki kontrolü
        if (!interaction.member.permissions.has(PermissionFlagsBits.BanMembers)) {
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Yetki Hatası')
                .setDescription('Bu komutu kullanmak için **Üyeleri Yasakla** yetkisine sahip olmalısın!')
                .setTimestamp();
            
            return interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }

        const targetUser = interaction.options.getUser('kullanıcı');
        const reason = interaction.options.getString('sebep') || 'Belirtilmemiş';

        // Bot sahibi veya daha yüksek yetkili kontrolü
        const targetMember = await interaction.guild.members.fetch(targetUser.id).catch(() => null);
        
        if (targetMember && !targetMember.bannable) {
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Hata')
                .setDescription('Bu kullanıcıyı yasaklayamam! (Daha yüksek yetkiye sahip olabilir)')
                .setTimestamp();
            
            return interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }

        await interaction.deferReply();

        try {
            await targetUser.ban({ reason: `${reason} - Yetkili: ${interaction.user.tag}` });

            const successEmbed = new EmbedBuilder()
                .setColor(0x00FF00)
                .setTitle('🔨 Kullanıcı Yasaklandı')
                .addFields(
                    { name: 'Yasaklanan Kullanıcı', value: `${targetUser.tag}`, inline: true },
                    { name: 'ID', value: targetUser.id, inline: true },
                    { name: 'Sebep', value: reason, inline: false },
                    { name: 'Yetkili', value: interaction.user.tag, inline: true }
                )
                .setTimestamp()
                .setThumbnail(targetUser.displayAvatarURL());

            await interaction.editReply({ embeds: [successEmbed] });

            // Log kanalına gönder (eğer ayarlıysa)
            const logChannelId = process.env.MOD_LOG_CHANNEL_ID;
            if (logChannelId) {
                const logChannel = interaction.guild.channels.cache.get(logChannelId);
                if (logChannel && logChannel.isTextBased()) {
                    const logEmbed = new EmbedBuilder()
                        .setColor(0xFF0000)
                        .setTitle('🔨 Ban İşlemi')
                        .addFields(
                            { name: 'Yasaklanan', value: `${targetUser.tag} (${targetUser.id})` },
                            { name: 'Yetkili', value: `${interaction.user.tag} (${interaction.user.id})` },
                            { name: 'Sebep', value: reason }
                        )
                        .setTimestamp();
                    
                    await logChannel.send({ embeds: [logEmbed] });
                }
            }

        } catch (error) {
            console.error('Ban hatası:', error);
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Hata')
                .setDescription('Kullanıcı yasaklanırken bir hata oluştu!')
                .setTimestamp();
            
            await interaction.editReply({ embeds: [errorEmbed] });
        }
    }
};
