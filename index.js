require('dotenv').config();
const { Client, GatewayIntentBits, Collection } = require('discord.js');
const db = require('./utils/database');
const { loadCommands } = require('./handlers/commandHandler');
const { loadEvents } = require('./handlers/eventHandler');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildPresences,
        GatewayIntentBits.GuildVoiceStates
    ]
});

client.commands = new Collection();
client.db = db;

// Bot sahibini ayarla
client.ownerId = process.env.OWNER_ID;

// Komutları yükle
loadCommands(client);

// Eventleri yükle
loadEvents(client);

// Hata yakalama
process.on('unhandledRejection', error => {
    console.error('İşlenmemiş Promise Reddi:', error);
});

process.on('uncaughtException', error => {
    console.error('Yakalanmamış Özel Durum:', error);
});

// Susturma sürelerini kontrol et (her dakika)
setInterval(() => {
    try {
        const now = Math.floor(Date.now() / 1000);
        const expiredMutes = db.prepare('SELECT * FROM mutes WHERE expires_at <= ?').all(now);
        
        for (const mute of expiredMutes) {
            const guild = client.guilds.cache.get(mute.guild_id);
            if (!guild) continue;
            
            const member = guild.members.cache.get(mute.user_id);
            if (member && member.isCommunicationDisabled()) {
                member.timeout(null, 'Susturma süresi doldu').catch(console.error);
            }
            
            // Veritabanından sil
            db.prepare('DELETE FROM mutes WHERE id = ?').run(mute.id);
            
            console.log(`✅ Susturma süresi doldu: ${mute.user_id}`);
        }
    } catch (error) {
        console.error('Susturma kontrol hatası:', error);
    }
}, 60000);

// Botu başlat
client.login(process.env.DISCORD_TOKEN).then(() => {
    console.log('✅ Bot başarıyla giriş yaptı!');
}).catch(err => {
    console.error('❌ Bot girişi başarısız:', err);
});
