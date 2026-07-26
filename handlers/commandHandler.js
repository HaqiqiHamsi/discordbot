const fs = require('fs');
const path = require('path');

function loadCommands(client, dryRun = false) {
    const commandFolders = ['moderation', 'setup', 'info', 'mta', 'utility', 'ticket'];
    
    for (const folder of commandFolders) {
        const commandPath = path.join(__dirname, '../commands', folder);
        
        if (!fs.existsSync(commandPath)) {
            console.warn(`⚠️ Klasör bulunamadı: ${folder}`);
            continue;
        }
        
        const commandFiles = fs.readdirSync(commandPath).filter(file => file.endsWith('.js'));
        
        for (const file of commandFiles) {
            const filePath = path.join(commandPath, file);
            try {
                const command = require(filePath);
                
                if (command.data && command.data.name) {
                    if (dryRun) {
                        // Sadece komutları topla (deploy için)
                        if (typeof client.commands.register === 'function') {
                            client.commands.register(command);
                        }
                    } else {
                        // Gerçek kayıt (bot çalışırken)
                        if (client.commands && typeof client.commands.set === 'function') {
                            client.commands.set(command.data.name, command);
                        }
                    }
                }
            } catch (error) {
                console.error(`❌ Komut yüklenirken hata (${file}):`, error);
            }
        }
    }
    
    if (!dryRun) {
        console.log(`✅ ${client.commands.size} komut yüklendi!`);
    }
}

module.exports = { loadCommands };
