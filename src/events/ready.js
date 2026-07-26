const { Events } = require('discord.js');

module.exports = {
    name: Events.Ready,
    once: true,
    execute(client) {
        console.log(`🤖 ${client.user.tag} olarak Discord'a bağlanıldı!`);
        console.log(`📊 ${client.guilds.cache.size} sunucuda aktif.`);
    }
};
