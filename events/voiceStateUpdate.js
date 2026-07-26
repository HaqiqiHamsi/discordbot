const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: 'voiceStateUpdate',
    async execute(oldState, newState, client) {
        if (!newState.guild || newState.member.user.bot) return;

        // Ses kanalına giriş
        if (!oldState.channel && newState.channel) {
            // Ses süresi takibi başlat (basit versiyon)
            const now = Math.floor(Date.now() / 1000);
            client.voiceJoinTimes = client.voiceJoinTimes || {};
            client.voiceJoinTimes[newState.member.id] = now;
        }

        // Ses kanalından çıkış
        if (oldState.channel && !newState.channel) {
            const joinTime = client.voiceJoinTimes?.[oldState.member.id];
            
            if (joinTime) {
                const now = Math.floor(Date.now() / 1000);
                const duration = now - joinTime;
                
                // Veritabanına kaydet
                client.db.addVoiceTime(oldState.member.id, oldState.guild.id, duration);
                
                delete client.voiceJoinTimes[oldState.member.id];
            }
        }

        // Kanal değiştirme
        if (oldState.channel && newState.channel && oldState.channel.id !== newState.channel.id) {
            const joinTime = client.voiceJoinTimes?.[oldState.member.id];
            
            if (joinTime) {
                const now = Math.floor(Date.now() / 1000);
                const duration = now - joinTime;
                
                client.db.addVoiceTime(oldState.member.id, oldState.guild.id, duration);
                
                // Yeni kanal için zamanı sıfırla
                client.voiceJoinTimes[newState.member.id] = now;
            }
        }
    }
};
