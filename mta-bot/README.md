# MTA Discord Bot - Kurulum Rehberi

## 📋 Özellikler

### 🎮 MTA Sunucu Komutları
- `/sunucu` veya `/durum` - MTA sunucu durumunu kontrol eder
- `/oyuncular` - Sunucudaki aktif oyuncu listesini gösterir
- `/bakim` - Bakım modunu açar/kapatır (Sadece bot sahibi)

### 🔨 Moderasyon Komutları
- `/ban` - Kullanıcıyı sunucudan yasaklar
- `/kick` - Kullanıcıyı sunucudan atar
- `/log-ayarla` - Giriş-çıkış log kanalını ayarlar (Yöneticiler)

### 📊 Genel Komutlar
- `/yardim` - Tüm komutları listeler
- `/ping` - Bot gecikmesini kontrol eder

### 📝 Otomatik Log Sistemi
- Sunucuya giren kullanıcıları loglar
- Sunucudan çıkan kullanıcıları loglar

---

## 🚀 Kurulum Adımları

### 1. Bağımlılıkları Yükleyin
```bash
cd mta-bot
npm install
```

### 2. `.env` Dosyasını Ayarlayın
`.env.example` dosyasını `.env` olarak kopyalayın ve bilgileri doldurun:

```bash
cp .env.example .env
```

**.env Dosyası İçeriği:**
```env
DISCORD_TOKEN=YOUR_BOT_TOKEN_HERE
CLIENT_ID=YOUR_CLIENT_ID_HERE
GUILD_ID=YOUR_SERVER_ID_HERE
MTA_SERVER_IP=127.0.0.1
MTA_SERVER_PORT=22003
BOT_OWNER_ID=YOUR_DISCORD_USER_ID_HERE
```

**Bilgileri Nasıl Alırsınız:**
- `DISCORD_TOKEN`: [Discord Developer Portal](https://discord.com/developers/applications) > Bot > Token
- `CLIENT_ID`: Discord Developer Portal > General Information > Application ID
- `GUILD_ID`: Discord'da sunucu ID'sini almak için Geliştirici Modunu açın ve sunucuya sağ tıklayın
- `MTA_SERVER_IP`: MTA sunucunuzun IP adresi
- `MTA_SERVER_PORT`: MTA sunucunuzun portu (varsayılan: 22003)
- `BOT_OWNER_ID`: Discord kullanıcı ID'niz (Geliştirici Modu ile alın)

### 3. Slash Komutlarını Dağıtın
```bash
npm run deploy
```

Bu komut tüm slash komutlarını sunucunuza yükler.

### 4. Botu Başlatın
```bash
npm start
```

---

## ⚙️ MTA Sunucu API Entegrasyonu

Bot, MTA sunucunuzdan bilgi almak için HTTP istekleri yapar. MTA sunucunuzun aşağıdaki endpoint'leri desteklemesi gerekir:

- `http://IP:PORT/info.json` - Sunucu bilgileri
- `http://IP:PORT/players.json` - Oyuncu listesi

**MTA Sunucunuzda API'yi Aktif Etmek İçin:**
1. `acl.xml` dosyanızı düzenleyin
2. HTTP API erişimini etkinleştirin
3. Gerekirse `mtaserver.conf` dosyasında HTTP ayarlarını yapın

---

## 🛠️ Ekstra Öneriler

### Gelecek Sürümler İçin Önerilen Özellikler:
1. **Veritabanı Desteği** (SQLite/MongoDB)
   - Kalıcı bakım modu durumu
   - Sunucu bazlı log kanalı kaydı
   - Kullanıcı uyarı sistemi

2. **Otomatik Mesajlar**
   - Belirli aralıklarla sunucu durumu paylaşımı
   - Oyuncu sayısı değiştiğinde bildirim

3. **Web Panel**
   - Sunucu istatistikleri için web arayüzü
   - Canlı oyuncu grafiği

4. **Ek Moderasyon Komutları**
   - `/mute` - Kullanıcıyı sustur
   - `/warn` - Kullanıcıya uyarı ver
   - `/clear` - Kanal mesajlarını temizle

5. **MTA Özel Komutları**
   - `/oyuncu-bilgi [isim]` - Belirli oyuncunun bilgilerini göster
   - `/sunucu-istatistik` - Detaylı sunucu istatistikleri

---

## 📁 Proje Yapısı

```
mta-bot/
├── index.js              # Ana bot dosyası
├── deploy-commands.js    # Komut dağıtım scripti
├── package.json          # Paket yapılandırması
├── .env                  # Ortam değişkenleri (oluşturulmalı)
├── .env.example          # Örnek ortam değişkenleri
├── commands/             # Slash komutları
│   ├── sunucu.js
│   ├── durum.js
│   ├── oyuncular.js
│   ├── bakim.js
│   ├── ban.js
│   ├── kick.js
│   ├── log-ayarla.js
│   ├── yardim.js
│   └── ping.js
└── events/               # Event handler'ları
    ├── ready.js
    ├── interactionCreate.js
    ├── guildMemberAdd.js
    └── guildMemberRemove.js
```

---

## ❓ Sorun Giderme

**Komutlar görünmüyor?**
- Botu sunucunuzdan çıkarıp tekrar ekleyin
- `npm run deploy` komutunu tekrar çalıştırın
- Bot yetkilerinin doğru olduğundan emin olun

**Sunucu durumu gösterilmiyor?**
- MTA sunucunuzun HTTP API'sinin aktif olduğunu kontrol edin
- `.env` dosyasındaki IP ve PORT bilgilerinin doğru olduğundan emin olun

**Log kanalı çalışmıyor?**
- `/log-ayarla` komutu ile bir kanal ayarlayın
- Botun o kanala mesaj gönderme yetkisi olduğundan emin olun

---

## 📞 Destek

Sorun yaşarsanız veya önerileriniz varsa lütfen bildirin!
