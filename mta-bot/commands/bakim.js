const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('bakim')
        .setDescription('Bakım modunu açar/kapatır (Sadece Bot Sahibi)')
        .addStringOption(option =>
            option.setName('durum')
                .setDescription('Bakım durumunu seçin')
                .setRequired(true)
                .addChoices(
                    { name: 'Aç', value: 'ac' },
                    { name: 'Kapat', value: 'kapat' }
                )
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    
    async execute(interaction, client) {
        const botOwnerId = process.env.BOT_OWNER_ID;
        
        // Sadece bot sahibi kullanabilir
        if (interaction.user.id !== botOwnerId) {
            const errorEmbed = new EmbedBuilder()
                .setColor(0xFF0000)
                .setTitle('❌ Yetki Hatası')
                .setDescription('Bu komutu sadece bot sahibi kullanabilir!')
                .setTimestamp();
            
            return interaction.reply({ embeds: [errorEmbed], ephemeral: true });
        }

        const durum = interaction.options.getString('durum');
        const bakimAktif = durum === 'ac';

        // Basit bellek içi bakım durumu (gerçek projede veritabanı kullanılmalı)
        // Global değişken olarak sakla
        global.bakimModu = bakimAktif;

        const embed = new EmbedBuilder()
            .setColor(bakimAktif ? 0xFFA500 : 0x00FF00)
            .setTitle(bakimAktif ? '🔧 Bakım Modu AÇILDI' : '✅ Bakım Modu KAPATILDI')
            .setDescription(bakimAktif 
                ? 'Sunucu şu anda bakım modunda. Sadece bot sahibi IP görebilir.'
                : 'Sunucu normal moda döndü. Herkes IP görebilir.')
            .setTimestamp()
            .setFooter({ text: `Yetkili: ${interaction.user.tag}` });

        await interaction.reply({ embeds: [embed] });
    }
};
