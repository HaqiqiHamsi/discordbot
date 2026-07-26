# 🤖 Discord Slash Komut Botu

Node.js ve discord.js v14 ile geliştirilmiş, genişletilebilir slash komutlu Discord botu.

## 📁 Proje Yapısı

```
discord-bot/
├── src/
│   ├── index.js              # Ana bot dosyası
│   ├── deploy-commands.js    # Slash komutları yükleme scripti
│   ├── commands/             # Komut dosyaları
│   │   ├── ping.js
│   │   └── merhaba.js
│   └── events/               # Event handler dosyaları
│       ├── interactionCreate.js
│       └── ready.js
├── .env                      # Ortam değişkenleri (oluşturmanız gerek)
├── .env.example              # Örnek ortam değişkenleri
├── package.json
└── README.md
```

## 🚀 Kurulum

### 1. Bağımlılıkları Yükleyin
```bash
npm install
```

### 2. Discord Bot Token'ınızı Alın

1. [Discord Developer Portal](https://discord.com/developers/applications)'a gidin
2. "New Application" butonuna tıklayın
3. "Bot" sekmesinden bot oluşturun
4. "Reset Token" ile token'ınızı alın
5. "OAuth2 > URL Generator" sayfasından bot'u sunucunuza ekleyin

### 3. .env Dosyasını Oluşturun

`.env.example` dosyasını `.env` olarak kopyalayın:
```bash
cp .env.example .env
```

`.env` dosyasını düzenleyin:
```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_client_id_here
```

**Client ID'yi bulmak için:** Developer Portal'da "General Information" sekmesine bakın.

### 4. Slash Komutlarını Yükleyin

```bash
npm run deploy
```

Bu komut, `/ping` ve `/merhaba` komutlarını Discord'a kaydeder.

### 5. Bot'u Başlatın

```bash
npm start
```

## 📝 Mevcut Komutlar

| Komut | Açıklama | Kullanım |
|-------|----------|----------|
| `/ping` | Botun gecikme değerini gösterir | `/ping` |
| `/merhaba` | Kullanıcıya selam verir | `/merhaba [@kullanıcı]` |

## 🔧 Yeni Komut Ekleme

1. `src/commands/` klasörüne yeni bir dosya oluşturun (örn: `komutadi.js`)
2. Aşağıdaki şablonu kullanın:

```javascript
const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('komutadi')
        .setDescription('Komut açıklaması'),
    async execute(interaction) {
        await interaction.reply('Komut çalıştı!');
    },
};
```

3. `src/deploy-commands.js` dosyasına yeni komutu ekleyin
4. `npm run deploy` komutunu çalıştırın

## 🎯 Gelişmiş Özellikler (İleride Eklenebilir)

- [ ] Moderasyon komutları (kick, ban, mute)
- [ ] Müzik çalma özelliği
- [ ] Seviye sistemi
- [ ] Ekonomi sistemi
- [ ] Log kayıtları
- [ ] Veritabanı entegrasyonu
- [ ] Web dashboard

## ⚠️ Önemli Notlar

- **Token'ınızı asla paylaşmayın!**
- Bot'unuzun intents izinlerini Developer Portal'dan ayarlayın
- Slash komutlarının görünmesi birkaç dakika sürebilir

## 📚 Kaynaklar

- [Discord.js Dokümantasyonu](https://discord.js.org/)
- [Discord Developer Portal](https://discord.com/developers/docs)
- [Slash Commands Rehberi](https://discord.com/developers/docs/interactions/application-commands)

## 🤝 Katkıda Bulunma

Pull request'ler ve issue'lar açıktır!

## 📄 Lisans

ISC License
