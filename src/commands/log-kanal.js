const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('log-kanal')
        .setDescription('Log kanalını ayarlar (Yönetici yetkisi gerekir).')
        .addChannelOption(option =>
            option.setName('kanal')
                .setDescription('Log mesajlarının gönderileceği kanal')
                .setRequired(true)
        ),
    
    async execute(interaction, client) {
        // Yönetici yetkisi kontrolü
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            return interaction.reply({
                content: '❌ Bu komutu kullanmak için yönetici yetkiniz olmalı!',
                ephemeral: true
            });
        }

        const channel = interaction.options.getChannel('kanal');

        // Kanalın metin kanalı olup olmadığını kontrol et
        if (!channel.isTextBased()) {
            return interaction.reply({
                content: '❌ Log kanalı bir metin kanalı olmalı!',
                ephemeral: true
            });
        }

        await interaction.deferReply();

        try {
            // Veritabanına kaydet veya güncelle
            const stmt = client.db.prepare(`
                INSERT OR REPLACE INTO guild_settings (guild_id, log_channel_id) 
                VALUES (?, ?)
            `);
            stmt.run(interaction.guild.id, channel.id);

            const embed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('✅ Log Kanalı Ayarlandı')
                .addFields(
                    { name: '📍 Kanal', value: `${channel.name} (${channel.id})`, inline: false },
                    { name: '🛡️ Yetkili', value: `${interaction.user.tag}`, inline: true }
                )
                .setDescription('Artık tüm moderasyon işlemleri bu kanala kaydedilecek.')
                .setFooter({ text: 'MTA Sunucu Yönetim Botu' })
                .setTimestamp();

            // Test mesajı gönder
            const testEmbed = new EmbedBuilder()
                .setColor('#00FF00')
                .setTitle('🎉 Log Sistemi Aktif!')
                .setDescription('Bu kanal artık log kanalı olarak ayarlandı. Ban, kick, mute, clear gibi işlemler burada görünecek.')
                .setTimestamp();

            await channel.send({ embeds: [testEmbed] });
            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            console.error('Log kanal ayarlama hatası:', error);
            await interaction.editReply({
                content: '❌ Log kanalı ayarlanırken bir hata oluştu!'
            });
        }
    }
};
