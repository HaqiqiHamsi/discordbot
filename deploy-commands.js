require('dotenv').config();
const { REST, Routes } = require('discord.js');
const { loadCommands } = require('./handlers/commandHandler');

const commands = [];
loadCommands({ commands: { register: (cmd) => commands.push(cmd.toJSON()) } }, true);

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

(async () => {
    try {
        console.log(`${commands.length} komut yenileniyor...`);

        const registeredCommands = await rest.put(
            Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
            { body: commands }
        );

        console.log(`✅ ${registeredCommands.length} komut başarıyla kaydedildi!`);
    } catch (error) {
        console.error('❌ Komut kaydetme hatası:', error);
    }
})();
