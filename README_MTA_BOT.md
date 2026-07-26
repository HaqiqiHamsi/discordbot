# 🎮 MTA Sunucu Discord Botu

Gelişmiş MTA (Multi Theft Auto) sunucu durum takip Discord botu. Sunucunuzun durumunu, oyuncu listesini takip edin ve bakım modunu yönetin.

## ✨ Özellikler

### 🔍 `/durum` - Sunucu Durumu Kontrolü
- Sunucunun aktif olup olmadığını kontrol eder
- Aktif ise: IP adresi, oyuncu sayısı, harita bilgisi ve oyuncu listesi gösterir
- Kapalı ise: "Sunucu Kapalı!" uyarısı verir
- Bakım modunda ise: Sadece bot sahibi IP görebilir, diğerleri "Sunucu Bakımda" mesajı görür

### 🔧 `/bakim` - Bakım Modu Yönetimi (Sadece Bot Sahibi)
- `/bakim ac`: Bakım modunu açar, oyuncular IP göremez
- `/bakim kapat`: Bakım modunu kapatır, IP görünür olur

### 👥 `/oyuncu-listesi` - Oyuncu Listesi Paylaşımı
- Belirlediğiniz bir kanala detaylı oyuncu listesi gönderir
- Oyuncu isimleri, toplam oyuncu sayısı, harita bilgisi

### 🏓 `/ping` - Bot Gecikme Kontrolü
- Botun tepki süresini gösterir

### 👋 `/merhaba` - Selamlama
- Kendinize veya başka bir kullanıcıya selam verir

## 📋 Kurulum

### 1. Gereksinimler
- Node.js 16.9.0 veya üzeri
- Discord Bot Token'ı
- MTA Sunucusu (Query portu açık olmalı)

### 2. Bot Token ve Ayarlar

`.env.example` dosyasını `.env` olarak kopyalayın:
```bash
cp .env.example .env
```

`.env` dosyasını düzenleyin:
```env
# Discord Bot Bilgileri
DISCORD_TOKEN=your_discord_bot_token_here
CLIENT_ID=your_client_id_here

# Bot Sahibi ID (Bakım komutunu kullanacak kişi)
BOT_OWNER_ID=your_discord_user_id_here

# MTA Sunucu Bilgileri
MTA_SERVER_IP=127.0.0.1
MTA_SERVER_PORT=22003
```

**Önemli Notlar:**
- `DISCORD_TOKEN`: [Discord Developer Portal](https://discord.com/developers/applications) dan alın
- `CLIENT_ID`: Aynı portal dan Application ID
- `BOT_OWNER_ID`: Discord kullanıcı ID'niz (Geliştirici modunu açarak bulabilirsiniz)
- `MTA_SERVER_IP`: MTA sunucunuzun IP adresi
- `MTA_SERVER_PORT`: MTA sunucunuzun query portu (varsayılan: 22003)

### 3. Bağımlılıkları Yükleyin
```bash
npm install
```

### 4. Slash Komutlarını Yükleyin
```bash
npm run deploy
```

### 5. Botu Başlatın
```bash
npm start
```

## 🛡️ İzinler

Botun düzgün çalışması için şu izinlere ihtiyacı var:
- Mesaj Gönderme
- Embed Linkleri
- Slash Komutları Kullanma

## 📁 Proje Yapısı

```
/workspace
├── src/
│   ├── commands/
│   │   ├── durum.js          # Sunucu durum kontrolü
│   │   ├── bakim.js          # Bakım modu yönetimi
│   │   ├── oyuncu-listesi.js # Oyuncu listesi paylaşımı
│   │   ├── ping.js           # Ping komutu
│   │   └── merhaba.js        # Selamlama komutu
│   ├── events/
│   │   ├── ready.js          # Bot hazır olayı
│   │   └── interactionCreate.js # Komut işleme
│   ├── index.js              # Ana bot dosyası
│   └── deploy-commands.js    # Komut yükleme scripti
├── .env                      # Çevre değişkenleri (gitignore'da)
├── .env.example              # Örnek çevre değişkenleri
└── package.json              # Proje bağımlılıkları
```

## 🔒 Güvenlik

- Bakım modu komutu sadece `BOT_OWNER_ID` ile belirlenen kullanıcı tarafından kullanılabilir
- Bakım modundayken normal kullanıcılar IP adresini göremez
- Bot sahibi her zaman tam bilgiye erişebilir

## 🐛 Sorun Giderme

### Bot komutları görünmüyor
- `npm run deploy` komutunu tekrar çalıştırın
- Botu sunucudan atıp tekrar ekleyin

### Sunucu durumu gösterilmiyor
- MTA sunucu query portunun açık olduğundan emin olun
- Firewall ayarlarını kontrol edin
- `MTA_SERVER_IP` ve `MTA_SERVER_PORT` değerlerini kontrol edin

### Bakım modu çalışmıyor
- `BOT_OWNER_ID` değerinin doğru olduğundan emin olun
- Discord geliştirici modunu açıp kullanıcı ID'nizi kopyalayın

## 📝 Lisans

ISC

## 💬 Destek

Sorularınız için Discord sunucunuzda destek kanalını kullanabilirsiniz.
