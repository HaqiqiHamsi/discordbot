const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('log-ayarla')
        .setDescription('Giriş-çıkış log kanalını ayarlar (Yöneticiler)')
        .addChannelOption(option =>
            option.setName('kanal')
                .setDescription('Log mesajlarının gönderileceği kanal')
                .setRequired(true)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    
    async execute(interaction) {
        // Yetki kontrolü
        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Yetki Hatası')
                .setDescription('Bu komutu kullanmak için **Yönetici** yetkisine sahip olmalısın!')
                .setTimestamp();
            
            return interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }

        const channel = interaction.options.getChannel('kanal');

        if (!channel.isTextBased()) {
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Hata')
                .setDescription('Seçtiğiniz kanal bir metin kanalı değil!')
                .setTimestamp();
            
            return interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }

        // Basit bellek içi saklama (gerçek projede veritabanı kullanılmalı)
        // Bu örnek .env dosyasına yazmaz, runtime'da tutar
        global.entryExitLogChannelId = channel.id;

        const successEmbed = new EmbedBuilder()
            .setColor(0x00FF00)
            .setTitle('✅ Log Kanalı Ayarlandı')
            .setDescription(`Giriş-çıkış log kanalı başarıyla ayarlandı!\n\n📋 Kanal: ${channel.name}`)
            .addFields(
                { name: 'Kanal ID', value: channel.id, inline: true },
                { name: 'Yetkili', value: interaction.user.tag, inline: true }
            )
            .setTimestamp()
            .setFooter({ text: 'Artık giriş ve çıkışlar bu kanala kaydedilecek' });

        await interaction.reply({ embeds: [successEmbed] });

        // Test mesajı gönder
        const testEmbed = new EmbedBuilder()
            .setColor(0x0099FF)
            .setTitle('📝 Log Sistemi Aktif')
            .setDescription('Bu kanal artık giriş-çıkış logları için kullanılıyor.')
            .setTimestamp();

        await channel.send({ embeds: [testEmbed] });
    }
};
