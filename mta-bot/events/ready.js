const { Events } = require('discord.js');

module.exports = {
    name: Events.ClientReady,
    once: true,
    execute(client) {
        console.log(`✅ Bot başarıyla giriş yaptı: ${client.user.tag}`);
        console.log(`📊 ${client.guilds.cache.size} sunucuda aktif`);
        
        // Bot durumunu ayarla
        client.user.setPresence({
            activities: [{ name: 'MTA Sunucu Kontrol', type: 3 }], // Watching
            status: 'online'
        });
    }
};
