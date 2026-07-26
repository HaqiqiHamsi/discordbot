const { Client, GatewayIntentBits, Collection, ActivityType } = require('discord.js');
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

// Client oluştur - Gerekli intent'ler
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildModeration,
    ]
});

// Global değişkenler
client.commands = new Collection();
client.maintenanceMode = false; // Bakım modu durumu

// Veritabanı bağlantısı
const db = new Database('./bot_database.db');

// Tabloları oluştur
db.exec(`
    CREATE TABLE IF NOT EXISTS guild_settings (
        guild_id TEXT PRIMARY KEY,
        log_channel_id TEXT,
        welcome_channel_id TEXT,
        goodbye_channel_id TEXT,
        player_list_channel_id TEXT
    );
    
    CREATE TABLE IF NOT EXISTS warnings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        guild_id TEXT,
        moderator_id TEXT,
        reason TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS mutes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        guild_id TEXT,
        moderator_id TEXT,
        reason TEXT,
        expires_at DATETIME,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS bans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT,
        guild_id TEXT,
        moderator_id TEXT,
        reason TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

// Veritabanını client'a ekle
client.db = db;

// Komutları yükle
function loadCommands() {
    const commandsDir = path.join(__dirname, 'commands');
    const commandFiles = fs.readdirSync(commandsDir).filter(file => file.endsWith('.js'));
    
    for (const file of commandFiles) {
        const command = require(`./commands/${file}`);
        if ('data' in command && 'execute' in command) {
            client.commands.set(command.data.name, command);
            console.log(`✅ Komut yüklendi: ${command.data.name}`);
        } else {
            console.warn(`⚠️  Komut hatalı: ${file}`);
        }
    }
}

// Eventleri yükle
function loadEvents() {
    const eventsDir = path.join(__dirname, 'events');
    const eventFiles = fs.readdirSync(eventsDir).filter(file => file.endsWith('.js'));
    
    for (const file of eventFiles) {
        const event = require(`./events/${file}`);
        if (event.once) {
            client.once(event.name, (...args) => event.execute(...args, client));
        } else {
            client.on(event.name, (...args) => event.execute(...args, client));
        }
        console.log(`✅ Event yüklendi: ${event.name}`);
    }
}

// Otomatik durum mesajları
const statusMessages = [
    'MTA Sunucusu | /durum',
    'Oyunculara Hizmet Veriyor',
    'En İyi MTA Deneyimi',
    'Sunucu Aktif | /oyuncu-listesi',
    'Discord + MTA Entegrasyonu'
];

let statusIndex = 0;

function updateStatus() {
    client.user.setPresence({
        activities: [{ name: statusMessages[statusIndex], type: ActivityType.Playing }],
        status: 'online'
    });
    statusIndex = (statusIndex + 1) % statusMessages.length;
}

// Bot hazır olduğunda
client.once('ready', () => {
    console.log(`🤖 ${client.user.tag} olarak giriş yapıldı!`);
    console.log(`📊 ${client.guilds.cache.size} sunucuda aktif.`);
    
    // İlk durum ayarı
    updateStatus();
    
    // Her 10 saniyede bir durumu değiştir
    setInterval(updateStatus, 10000);
});

// Hata yakalama
process.on('unhandledRejection', error => {
    console.error('Unhandled promise rejection:', error);
});

// Başlat
loadCommands();
loadEvents();

client.login(process.env.DISCORD_TOKEN);
