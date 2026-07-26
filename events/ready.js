const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        console.log(`✅ Bot hazır! ${client.user.tag} olarak giriş yapıldı.`);
        
        // Otomatik durum mesajları
        const statuses = [
            `🎮 MTA Sunucusu Aktif`,
            `🛡️ Moderasyon Sistemi`,
            `⚙️ ${client.guilds.cache.size} Sunucu`,
            `👥 ${client.users.cache.size} Kullanıcı`
        ];

        let i = 0;
        setInterval(() => {
            client.user.setActivity(statuses[i % statuses.length], { type: 'PLAYING' });
            i++;
        }, 10000); // Her 10 saniyede bir değişir

        // Susturma sürelerini kontrol et
        checkMutes(client);
        setInterval(() => checkMutes(client), 60000); // Her dakika kontrol et
    }
};

async function checkMutes(client) {
    const now = Math.floor(Date.now() / 1000);
    
    for (const guild of client.guilds.cache.values()) {
        const mutes = client.db.getActiveMutes(guild.id);
        
        for (const mute of mutes) {
            if (mute.expires_at <= now * 1000) {
                const member = await guild.members.fetch(mute.user_id).catch(() => null);
                if (member && member.isCommunicationDisabled()) {
                    await member.timeout(null, 'Susturma süresi doldu').catch(() => {});
                    
                    const logChannelId = client.db.getSetting(guild.id, 'log_channel');
                    if (logChannelId) {
                        const logChannel = await guild.channels.fetch(logChannelId).catch(() => null);
                        if (logChannel) {
                            const embed = new EmbedBuilder()
                                .setColor('#00ff00')
                                .setTitle('🔊 Susturma Sona Erdi')
                                .addFields(
                                    { name: 'Kullanıcı', value: `<@${mute.user_id}>`, inline: true },
                                    { name: 'Sebep', value: mute.reason || 'Belirtilmemiş', inline: true }
                                )
                                .setTimestamp();
                            await logChannel.send({ embeds: [embed] }).catch(() => {});
                        }
                    }
                }
            }
        }
    }
}
