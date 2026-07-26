const fs = require('fs');
const path = require('path');

function loadEvents(client) {
    const eventPath = path.join(__dirname, '../events');
    
    if (!fs.existsSync(eventPath)) {
        console.warn('⚠️ Events klasörü bulunamadı!');
        return;
    }
    
    const eventFiles = fs.readdirSync(eventPath).filter(file => file.endsWith('.js'));
    
    for (const file of eventFiles) {
        const filePath = path.join(eventPath, file);
        try {
            const event = require(filePath);
            
            if (event.name && event.execute) {
                if (event.once) {
                    client.once(event.name, (...args) => event.execute(...args, client));
                } else {
                    client.on(event.name, (...args) => event.execute(...args, client));
                }
            }
        } catch (error) {
            console.error(`❌ Event yüklenirken hata (${file}):`, error);
        }
    }
    
    console.log(`✅ ${eventFiles.length} event yüklendi!`);
}

module.exports = { loadEvents };
