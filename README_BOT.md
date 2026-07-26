# 🤖 MTA Discord Yönetim Botu

Gelişmiş MTA sunucu yönetim ve Discord moderasyon botu. Slash komutları ile kolay kullanım, veritabanı desteği ve kapsamlı log sistemi.

## ✨ Özellikler

### 🎮 MTA Sunucu Özellikleri
- **`/durum`** - MTA sunucu durumunu kontrol eder (aktif/kapalı/bakım)
- **`/oyuncu-listesi`** - Aktif oyuncu listesini gösterir
- **`/bakım`** - Bakım modunu açıp kapatır (sadece bot sahibi)

### 🛡️ Moderasyon Komutları
- **`/ban`** - Kullanıcıyı sunucudan yasaklar
- **`/kick`** - Kullanıcıyı sunucudan atar
- **`/mute`** - Kullanıcıyı belirli süre susturur
- **`/clear`** - Kanalda mesajları temizler

### ⚙️ Ayar Komutları
- **`/log-kanal`** - Log kanalını ayarlar (yönetici yetkisi gerekir)

### 📊 Otomatik Özellikler
- **Giriş/Çıkış Logları** - Sunucuya giren/çıkan üyeleri otomatik loglar
- **Otomatik Durum Mesajları** - Bot durumu her 10 saniyede değişir
- **Veritabanı Kaydı** - Tüm cezalar SQLite veritabanında saklanır

## 📋 Kurulum

### 1. Bağımlılıkları Yükleyin
```bash
npm install
```

### 2. .env Dosyasını Ayarlayın
`.env.example` dosyasını `.env` olarak kopyalayın ve bilgilerinizi girin:

```env
DISCORD_TOKEN=your_discord_bot_token_here
CLIENT_ID=your_client_id_here
BOT_OWNER_ID=your_discord_user_id_here
MTA_SERVER_IP=127.0.0.1
MTA_SERVER_PORT=22003
```

### 3. Slash Komutlarını Yükleyin
```bash
npm run deploy
```

### 4. Botu Başlatın
```bash
npm start
```

## 🔧 Komut Detayları

### /ban
- **Yetki:** BanMembers
- **Parametreler:** kullanıcı, sebep (opsiyonel), sil-gün (0-7)
- **Özellikler:** Veritabanına kaydeder, log kanalına mesaj gönderir

### /kick
- **Yetki:** KickMembers
- **Parametreler:** kullanıcı, sebep (opsiyonel)
- **Özellikler:** Log kanalına mesaj gönderir

### /mute
- **Yetki:** ModerateMembers
- **Parametreler:** kullanıcı, süre (dakika, 1-1440), sebep (opsiyonel)
- **Özellikler:** Timeout uygular, veritabanına kaydeder, log kanalına mesaj gönderir

### /clear
- **Yetki:** ManageMessages
- **Parametreler:** miktar (1-100), kullanıcı (opsiyonel)
- **Özellikler:** Belirli kullanıcının mesajlarını da silebilir, 14 günden eski mesajlar silinemez

### /durum
- **Yetki:** Herkes
- **Özellikler:** 
  - Sunucu aktifse: IP, oyuncu sayısı, harita, oyuncu listesi
  - Sunucu kapalıysa: "Sunucu Kapalı!" mesajı
  - Bakım modundaysa: Sadece bot sahibi IP görebilir

### /bakım
- **Yetki:** Sadece Bot Sahibi
- **Alt Komutlar:** `ac`, `kapat`
- **Özellikler:** Bakım modunda IP sadece bot sahibine görünür

### /log-kanal
- **Yetki:** Administrator
- **Parametreler:** kanal
- **Özellikler:** Ban, kick, mute, clear, giriş/çıkış logları bu kanala gönderilir

## 📁 Proje Yapısı

```
/workspace
├── src/
│   ├── commands/
│   │   ├── ban.js          # Ban komutu
│   │   ├── kick.js         # Kick komutu
│   │   ├── mute.js         # Mute komutu
│   │   ├── clear.js        # Clear komutu
│   │   ├── durum.js        # MTA durum komutu
│   │   ├── bakim.js        # Bakım modu komutu
│   │   ├── log-kanal.js    # Log kanal ayarlama
│   │   ├── oyuncu-listesi.js
│   │   ├── ping.js
│   │   └── merhaba.js
│   ├── events/
│   │   ├── ready.js                    # Bot hazır olayı
│   │   ├── interactionCreate.js        # Slash komut işleme
│   │   ├── guildMemberAdd.js           # Üye giriş logu
│   │   └── guildMemberRemove.js        # Üye çıkış logu
│   ├── index.js            # Ana bot dosyası
│   └── deploy-commands.js  # Komut yükleme
├── .env                    # Gizli bilgiler (oluşturun)
├── .env.example            # Örnek .env dosyası
├── package.json
└── bot_database.db         # SQLite veritabanı (otomatik oluşur)
```

## 🗄️ Veritabanı Tabloları

### guild_settings
- `guild_id` - Sunucu ID
- `log_channel_id` - Log kanal ID
- `welcome_channel_id` - Hoşgeldin kanal ID
- `goodbye_channel_id` - Güle güle kanal ID
- `player_list_channel_id` - Oyuncu listesi kanal ID

### warnings
- `id` - Uyarı ID
- `user_id` - Kullanıcı ID
- `guild_id` - Sunucu ID
- `moderator_id` - Yetkili ID
- `reason` - Sebep
- `created_at` - Tarih

### mutes
- `id` - Mute ID
- `user_id` - Kullanıcı ID
- `guild_id` - Sunucu ID
- `moderator_id` - Yetkili ID
- `reason` - Sebep
- `expires_at` - Bitiş tarihi
- `created_at` - Oluşturulma tarihi

### bans
- `id` - Ban ID
- `user_id` - Kullanıcı ID
- `guild_id` - Sunucu ID
- `moderator_id` - Yetkili ID
- `reason` - Sebep
- `created_at` - Tarih

## 🔐 Güvenlik Özellikleri

- **Rol Hiyerarşisi:** Kendinden yüksek yetkiliye ceza verilemez
- **Kendini Cezalandırma Engeli:** Kendinize ban/kick/mute yapamazsınız
- **Bot Koruması:** Bota ceza verilemez
- **Yetki Kontrolü:** Her komut için gerekli yetkiler kontrol edilir
- **Log Sistemi:** Tüm işlemler log kanalına kaydedilir

## 🎯 Otomatik Durum Mesajları

Bot her 10 saniyede bir durumunu değiştirir:
- "MTA Sunucusu | /durum"
- "Oyunculara Hizmet Veriyor"
- "En İyi MTA Deneyimi"
- "Sunucu Aktif | /oyuncu-listesi"
- "Discord + MTA Entegrasyonu"

## 📝 Notlar

- 14 günden eski mesajlar `/clear` ile silinemez (Discord limiti)
- Mute süresi maksimum 24 saat (1440 dakika) olabilir
- Bakım modu sadece bot sahibi tarafından kontrol edilebilir
- Log sistemi çalışması için `/log-kanal` ile kanal ayarlanmalıdır

## 🚀 Gelecek Özellik Önerileri

- ⏰ Otomatik uyarı sistemi (5 uyarı = otomatik mute)
- 🎫 Ticket (destek) sistemi
- ✅ Kayıt onayı ile giriş kontrolü
- 🎮 MTA RCON entegrasyonu (Discord'dan sunucu yönetme)
- ⭐ XP/Seviye sistemi
- 📊 İstatistik komutları
- 🔄 Otomatik yedekleme sistemi

## 📄 Lisans

ISC

## 👨‍💻 Geliştirici

MTA Sunucu Yönetim Botu - Gelişmiş Discord Entegrasyonu
