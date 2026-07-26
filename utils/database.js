const Database = require('better-sqlite3');
const path = require('path');

class DatabaseManager {
    constructor() {
        this.db = new Database(path.join(__dirname, '../bot.db'));
        this.initializeTables();
    }

    initializeTables() {
        // Ayarlar tablosu - guild_id bazlı
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT
            )
        `);

        // Ticket ayarları
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS ticket_settings (
                guild_id TEXT PRIMARY KEY,
                ticket_category TEXT,
                support_role TEXT,
                log_channel TEXT,
                max_tickets INTEGER DEFAULT 1,
                channel_format TEXT DEFAULT 'ticket-{username}-{id}',
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Uyarılar tablosu
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS warnings (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT,
                guild_id TEXT,
                moderator_id TEXT,
                reason TEXT,
                created_at INTEGER DEFAULT (strftime('%s', 'now'))
            )
        `);

        // Susturmalar tablosu
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS mutes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id TEXT,
                guild_id TEXT,
                moderator_id TEXT,
                reason TEXT,
                expires_at INTEGER,
                created_at INTEGER DEFAULT (strftime('%s', 'now'))
            )
        `);

        // Oto-cevap tablosu
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS oto_cevaplar (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                guild_id TEXT,
                tetikleyici TEXT,
                yanit TEXT,
                aktif INTEGER DEFAULT 1,
                created_at INTEGER DEFAULT (strftime('%s', 'now'))
            )
        `);

        // Anti-nuke kayıtları
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS action_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                guild_id TEXT,
                user_id TEXT,
                action_type TEXT,
                target_type TEXT,
                target_id TEXT,
                timestamp INTEGER DEFAULT (strftime('%s', 'now'))
            )
        `);

        // Aktiflik tablosu
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS activity (
                user_id TEXT,
                guild_id TEXT,
                message_count INTEGER DEFAULT 0,
                voice_time INTEGER DEFAULT 0,
                last_active INTEGER DEFAULT (strftime('%s', 'now')),
                PRIMARY KEY (user_id, guild_id)
            )
        `);

        // Ticket sistemi tabloları
        this.db.exec(`
            CREATE TABLE IF NOT EXISTS tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                channel_id TEXT UNIQUE,
                guild_id TEXT,
                user_id TEXT,
                category TEXT,
                status TEXT DEFAULT 'open',
                claimed_by TEXT,
                created_at INTEGER,
                closed_at INTEGER,
                closed_by TEXT
            )
        `);

        this.db.exec(`
            CREATE TABLE IF NOT EXISTS ticket_blacklist (
                user_id TEXT,
                guild_id TEXT,
                reason TEXT,
                added_at TEXT DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (user_id, guild_id)
            )
        `);

        this.db.exec(`
            CREATE TABLE IF NOT EXISTS ticket_feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ticket_id INTEGER,
                user_id TEXT,
                rating INTEGER,
                comment TEXT,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (ticket_id) REFERENCES tickets(id)
            )
        `);

        console.log('✅ Veritabanı tabloları hazır!');
    }

    // Yardımcı metotlar
    prepare(sql) {
        return this.db.prepare(sql);
    }

    get(sql, ...params) {
        return this.db.prepare(sql).get(...params);
    }

    all(sql, ...params) {
        return this.db.prepare(sql).all(...params);
    }

    run(sql, ...params) {
        return this.db.prepare(sql).run(...params);
    }

    exec(sql) {
        return this.db.exec(sql);
    }

    // Ayarlar - key/value bazlı
    getSetting(key) {
        const row = this.db.prepare('SELECT value FROM settings WHERE key = ?').get(key);
        return row ? row.value : null;
    }

    setSetting(key, value) {
        this.db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)').run(key, value);
    }

    // Uyarılar
    addWarning(userId, guildId, moderatorId, reason) {
        this.db.prepare('INSERT INTO warnings (user_id, guild_id, moderator_id, reason) VALUES (?, ?, ?, ?)').run(userId, guildId, moderatorId, reason);
        return this.db.prepare('SELECT COUNT(*) as count FROM warnings WHERE user_id = ? AND guild_id = ?').get(userId, guildId).count;
    }

    getWarnings(userId, guildId) {
        return this.db.prepare('SELECT * FROM warnings WHERE user_id = ? AND guild_id = ? ORDER BY created_at DESC').all(userId, guildId);
    }

    clearWarnings(userId, guildId) {
        this.db.prepare('DELETE FROM warnings WHERE user_id = ? AND guild_id = ?').run(userId, guildId);
    }

    // Susturmalar
    addMute(userId, guildId, moderatorId, reason, durationMs) {
        const expiresAt = Date.now() + durationMs;
        this.db.prepare('INSERT INTO mutes (user_id, guild_id, moderator_id, reason, expires_at) VALUES (?, ?, ?, ?, ?)').run(userId, guildId, moderatorId, reason, expiresAt);
    }

    getActiveMutes(guildId) {
        const now = Math.floor(Date.now() / 1000);
        return this.db.prepare('SELECT * FROM mutes WHERE guild_id = ? AND expires_at > ?').all(guildId, now);
    }

    // Oto-cevap
    addAutoResponse(guildId, trigger, response) {
        this.db.prepare('INSERT INTO oto_cevaplar (guild_id, tetikleyici, yanit) VALUES (?, ?, ?)').run(guildId, trigger.toLowerCase(), response);
    }

    getAutoResponses(guildId) {
        return this.db.prepare('SELECT * FROM oto_cevaplar WHERE guild_id = ? AND aktif = 1').all(guildId);
    }

    removeAutoResponse(guildId, trigger) {
        this.db.prepare('DELETE FROM oto_cevaplar WHERE guild_id = ? AND tetikleyici = ?').run(guildId, trigger.toLowerCase());
    }

    // Anti-nuke log
    logAction(guildId, userId, actionType, targetType, targetId) {
        this.db.prepare('INSERT INTO action_logs (guild_id, user_id, action_type, target_type, target_id) VALUES (?, ?, ?, ?, ?)').run(guildId, userId, actionType, targetType, targetId);
    }

    getRecentActions(guildId, userId, actionType, minutes = 5) {
        const cutoff = Math.floor(Date.now() / 1000) - (minutes * 60);
        return this.db.prepare('SELECT * FROM action_logs WHERE guild_id = ? AND user_id = ? AND action_type = ? AND timestamp > ?').all(guildId, userId, actionType, cutoff);
    }

    // Aktiflik
    incrementMessageCount(userId, guildId) {
        const existing = this.db.prepare('SELECT user_id FROM activity WHERE user_id = ? AND guild_id = ?').get(userId, guildId);
        if (existing) {
            this.db.prepare('UPDATE activity SET message_count = message_count + 1, last_active = strftime(\'%s\', \'now\') WHERE user_id = ? AND guild_id = ?').run(userId, guildId);
        } else {
            this.db.prepare('INSERT INTO activity (user_id, guild_id, message_count) VALUES (?, ?, 1)').run(userId, guildId);
        }
    }

    getTopActivity(guildId, type = 'message', limit = 10) {
        if (type === 'message') {
            return this.db.prepare('SELECT user_id, message_count as score FROM activity WHERE guild_id = ? ORDER BY message_count DESC LIMIT ?').all(guildId, limit);
        } else {
            return this.db.prepare('SELECT user_id, voice_time as score FROM activity WHERE guild_id = ? ORDER BY voice_time DESC LIMIT ?').all(guildId, limit);
        }
    }

    addVoiceTime(userId, guildId, seconds) {
        const existing = this.db.prepare('SELECT user_id FROM activity WHERE user_id = ? AND guild_id = ?').get(userId, guildId);
        if (existing) {
            this.db.prepare('UPDATE activity SET voice_time = voice_time + ?, last_active = strftime(\'%s\', \'now\') WHERE user_id = ? AND guild_id = ?').run(seconds, userId, guildId);
        } else {
            this.db.prepare('INSERT INTO activity (user_id, guild_id, voice_time) VALUES (?, ?, ?)').run(userId, guildId, seconds);
        }
    }
}

module.exports = new DatabaseManager();
