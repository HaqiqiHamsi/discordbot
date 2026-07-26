const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('yardim')
        .setDescription('Bot komutlarını listeler'),
    
    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor(0x0099FF)
            .setTitle('🤖 MTA Discord Bot - Yardım Menüsü')
            .setDescription('Aşağıda tüm kullanılabilir komutları bulabilirsiniz:')
            .addFields(
                { 
                    name: '🎮 MTA Sunucu Komutları', 
                    value: '`/sunucu` - Sunucu durumunu kontrol eder\n`/oyuncular` - Aktif oyuncu listesini gösterir\n`/bakim` - Bakım modunu açar/kapatır (Sadece Sahip)', 
                    inline: false 
                },
                { 
                    name: '🔨 Moderasyon Komutları', 
                    value: '`/ban` - Kullanıcıyı yasaklar\n`/kick` - Kullanıcıyı atar\n`/log-ayarla` - Giriş-çıkış log kanalını ayarlar', 
                    inline: false 
                },
                { 
                    name: '📊 Genel Bilgi', 
                    value: '`/yardim` - Bu yardım menüsünü gösterir\n`/ping` - Bot gecikmesini kontrol eder', 
                    inline: false 
                }
            )
            .setFooter({ text: `Yetkili: ${interaction.user.tag}` })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
