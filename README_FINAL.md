# 🛡️ Gelişmiş MTA Guard Discord Botu

Tam donanımlı, modüler ve gelişmiş özelliklere sahip Discord botu. MTA sunucu yönetimi, moderasyon, güvenlik (guard), ticket sistemi ve daha fazlası!

## ✨ Özellikler

### 🔐 Moderasyon Komutları
- `/ban` - Kullanıcıyı yasaklar
- `/unban` - Yasağı kaldırır  
- `/kick` - Kullanıcıyı atar
- `/timeout` - Belirli süre susturur
- `/temizle` - Mesajları siler

### ⚙️ Kurulum & Ayar Komutları (Sadece Bot Sahibi)
- `/ayarlar mta-sunucu` - MTA IP ve port ayarla
- `/ayarlar bakim-kanali` - Bakım bildirim kanalı
- `/ayarlar log-kanali` - Log kanalı
- `/ayarlar hosgeldin-kanali` - Hoşgeldin kanalı
- `/ayarlar sayaç-kanali` - Sayaç kanalı + hedef
- `/ayarlar oto-rol` - Otomatik rol
- `/ayarlar guard-limit` - Guard limitleri (kanal/rol/uye/ban)

### 📊 Bilgi Komutları
- `/avatar` - Profil fotoğrafı
- `/ping` - Bot gecikmesi
- `/kullanıcı-bilgi` - Detaylı kullanıcı bilgisi

### 🎮 MTA Komutları
- `/sunucu` - MTA sunucu durumu + oyuncu listesi
- `/bakım` - Bakım modu (sadece bot sahibi)

### 🛠️ Yardımcı Komutlar
- `/oto-cevap-ekle` - Otomatik yanıt ekleme
- `/top-aktiflik` - En aktif kullanıcılar

### 🎫 Ticket Sistemi
- `/ticket-panel` - Panel kurulumu
- Butonlarla bilet açma
- Kategori desteği
- Transcript (sohbet geçmişi)
- Değerlendirme sistemi
- İstatistikler

### 🛡️ Guard Koruması
- **Anti-Nuke**: Kanal/rol silme limiti
- **Mass Ban Koruması**: Toplu ban engelleme
- **Anti-Bot**: Yetkisiz bot engelleme
- **Anti-Spam**: Hızlı mesaj engelleme
- **Caps Lock**: Büyük harf koruması
- **Link Koruması**: Davet linki engelleme
- **Otomatik Cezalandırma**: Limit aşımında yetki alma

### 📝 Otomatik Özellikler
- Hoşgeldin mesajları
- Üye çıkış logları
- Sayaç güncelleme
- Susturma süresi bitince otomatik açma
- Ses kanalı aktiflik takibi
- Mesaj aktiflik takibi
- Otomatik durum mesajları

## 🚀 Kurulum

### 1. Bağımlılıkları Yükle
```bash
npm install
```

### 2. .env Dosyasını Oluştur
```bash
DISCORD_TOKEN=bot_tokeniniz
CLIENT_ID=bot_client_id
GUILD_ID=sunucu_id
OWNER_ID=kendi_user_id
MTA_SERVER_IP=mta_sunucu_ip:port
```

### 3. Komutları Dağıt
```bash
npm run deploy
```

### 4. Botu Başlat
```bash
npm start
```

## ⚙️ İlk Kurulum Adımları

Botu başlattıktan sonra şu komutlarla ayarları yapın (sadece bot sahibi):

```
/ayarlar mta-sunucu ip:22003 port:22003
/ayarlar log-kanali #log-kanalı
/ayarlar hosgeldin-kanali #hoşgeldin
/ayarlar oto-rol @Üye
/ayarlar guard-limit kanal-silme:3 rol-silme:3 uye-atma:5 ban-limiti:3
```

## 📁 Proje Yapısı

```
/workspace/
├── index.js                 # Ana bot dosyası
├── deploy-commands.js       # Komut dağıtıcı
├── package.json            # Bağımlılıklar
├── .env                    # Ortam değişkenleri
├── utils/
│   └── database.js        # SQLite veritabanı
├── handlers/
│   ├── commandHandler.js  # Komut yükleme
│   └── eventHandler.js    # Event yükleme
├── commands/
│   ├── moderation/        # Moderasyon
│   ├── setup/            # Kurulum (ayarlar.js)
│   ├── info/             # Bilgi
│   ├── mta/              # MTA
│   ├── ticket/           # Ticket
│   └── utility/          # Yardımcı
└── events/
    ├── ready.js          # Bot hazır
    ├── interactionCreate.js
    ├── guildAuditLog.js  # Guard sistemi
    ├── channelDelete.js  # Kanal koruma
    ├── guildMemberAdd.js # Üye giriş + anti-bot
    ├── guildMemberRemove.js
    ├── messageCreate.js  # Anti-spam, caps, oto-cevap
    ├── ticketSystem.js   # Ticket sistemi
    └── ...
```

## 🔒 Güvenlik Özellikleri

- Bot sahibi her zaman korunur
- Yetki hiyerarşisine saygı (bot daha düşük yetkideyse müdahale etmez)
- Audit log tabanlı tespit
- Gerçek zamanlı limit takibi
- Otomatik cezalandırma ve loglama

## 📞 Destek

Sorun yaşarsanız:
1. `.env` dosyasını kontrol edin
2. Bot yetkilerini doğrulayın
3. Loglara bakın (`console.log`)

## 📄 Lisans

ISC

---

**Not**: Tüm komutlar slash komut (/) ile çalışır. Prefix komut desteklenmemektedir.
