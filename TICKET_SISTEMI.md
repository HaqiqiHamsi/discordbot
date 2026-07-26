# 🎫 Tam Ticket (Destek Talebi) Sistemi

## ✨ Özellikler

### 1. Kurulum & Panel Mimarisi
- **Buton ve Select Menu Desteği**: Kullanıcılar butona tıklayarak veya menüden kategori seçerek bilet açabilir
- **4 Kategori Desteği**: Genel Destek, Şikayet/Bildirim, Satın Alım/Ödeme, Yetkili Başvurusu
- **Kategoriye Özel Kanal & Rol Atama**: Her kategori için farklı kanal ve yetkili rolleri
- **Özel Kanal İsimlendirme**: `ticket-kullaniciadi-1234` formatı

### 2. Giriş Formları (Modal)
- **Ön Bilgi Toplama**: Konu, detaylı açıklama, ek bilgi alanları
- **Zorunlu/İsteğe Bağlı Alanlar**: Konu ve açıklama zorunlu, ek bilgi opsiyonel
- **Otomatik Karşılama**: Form bilgileri şık embed olarak bilete eklenir

### 3. Bilet İçi Yönetim
- **Devralma (Claim)**: Yetkili "Ben ilgileniyorum" diyerek bileti devralır
- **Kilitleme/Açma**: Kullanıcı yazışmasını engelleme/açma
- **Ekleme/Çıkarma**: Bilete kullanıcı ekleme (gelecek özellik)
- **İsim Değiştirme**: Kanal adını güncelleme (gelecek özellik)

### 4. Arşiv & Döküm (Transcript)
- **TXT Formatında Transcript**: Tüm mesajlar, görseller, zaman damgaları kaydedilir
- **DM ile Gönderim**: Kapatılan bilet geçmişi kullanıcıya DM ile gönderilir
- **Log Kanalı Entegrasyonu**: Kapatılan biletler log kanalına arşivlenir

### 5. Kapatma & Silme
- **Onaylı Kapatma**: Yanlış tıklamayı önlemek için onay butonu
- **Otomatik Silme**: Kapatıldıktan 5 saniye sonra kanal silinir
- **Inactivity Auto-Close**: Gelecek özellik - X saat işlem yapılmazsa otomatik kapatma

### 6. Limit & Koruma
- **Eşzamanlı Bilet Limiti**: Kullanıcı başına maksimum açık bilet sayısı (1-5 arası ayarlanabilir)
- **Karaliste (Ticket Ban)**: `/ticket-ban` ile kullanıcıları engelleme
- **Hesap Yaşı Sınırı**: Gelecek özellik

### 7. Değerlendirme & İstatistik
- **Puanlama Sistemi**: Kullanıcı 1-5 yıldız arası puan verebilir (gelecek)
- **İstatistik Komutu**: `/ticket-stats` ile genel veya kullanıcı bazlı istatistikler

## 🚀 Kurulum Adımları

### 1. Ticket Sistemini Kur
```bash
/ticket-kurulum kategori:<kategori> destek-rolü:<rol> log-kanalı:<kanal> maksimum-bilet:1
```

### 2. Panel Mesajını Oluştur
```bash
/ticket-panel kanal:<panel-kanalı>
```

### 3. Komutları Dağıt
```bash
npm run deploy
```

### 4. Botu Başlat
```bash
npm start
```

## 📋 Komut Listesi

| Komut | Açıklama | Yetki |
|-------|----------|-------|
| `/ticket-kurulum` | Ticket sistemini kurar | Admin |
| `/ticket-panel` | Panel mesajı oluşturur | Admin |
| `/ticket-ban` | Kullanıcıyı ticket'tan men eder | Admin |
| `/ticket-unban` | Men'i kaldırır | Admin |
| `/ticket-stats` | İstatistikleri gösterir | Admin |

## 🔘 Panel Butonları

- 🔹 **Genel Destek**: Genel sorular ve yardım
- 🔸 **Şikayet / Bildirim**: Kullanıcı/durum şikayeti
- 💰 **Satın Alım / Ödeme**: Ödeme sorunları
- ⭐ **Yetkili Başvurusu**: Ekibe katılma başvurusu

## 🛠️ Bilet İçi Butonlar

- 🙋 **Devral**: "Ben ilgileniyorum"
- 🔒 **Kilitle**: Sadece yetkililer yazabilir
- 🔐 **Kapat**: Bileti kapat ve kanalı sil

## 📊 Veritabanı Tabloları

- `ticket_settings`: Sunucu ayarları
- `tickets`: Açık/kapalı biletler
- `ticket_blacklist`: Engellenen kullanıcılar
- `ticket_feedback`: Puanlamalar (gelecek)

## 🔧 Yapılandırma

`.env` dosyasında:
```
DISCORD_TOKEN=bot_token
CLIENT_ID=client_id
GUILD_ID=sunucu_id
OWNER_ID=sahip_id
```

## 🎯 Gelecek Özellikler

- [ ] HTML Transcript (Web tabanlı görünüm)
- [ ] Puanlama/Anket sistemi
- [ ] Otomatik kapatma (inactivity)
- [ ] Hesap yaşı kontrolü
- [ ] Bilet içine kullanıcı ekleme/çıkarma
- [ ] Bilet ismi değiştirme
- [ ] Kategori transferi
- [ ] Yetkili performans istatistikleri

## 📞 Destek

Sorun yaşarsanız bot sahibine ulaşın.
