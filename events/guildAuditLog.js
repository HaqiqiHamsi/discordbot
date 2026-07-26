const { Events, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const db = require('../utils/database');

// Guard action kayıtları için geçici hafıza
const guardActions = new Map();

module.exports = {
    name: Events.GuildAuditLogEntryCreate,
    once: false,
    async execute(auditLogEntry, guild) {
        try {
            const executor = auditLogEntry.executor;
            if (!executor || executor.bot) return;

            // Bot sahibini koru
            const ownerId = process.env.OWNER_ID;
            if (executor.id === ownerId) return;

            // Guard ayarlarını al
            const kanalLimit = parseInt(db.getSetting('guard_kanal_limit')) || 3;
            const rolLimit = parseInt(db.getSetting('guard_rol_limit')) || 3;
            const uyeLimit = parseInt(db.getSetting('guard_uye_limit')) || 5;
            const banLimit = parseInt(db.getSetting('guard_ban_limit')) || 3;

            const now = Date.now();
            const windowMs = 60000; // 1 dakika penceresi

            const userKey = `guard_${executor.id}`;
            
            if (!guardActions.has(userKey)) {
                guardActions.set(userKey, {
                    channelDeletes: [],
                    roleDeletes: [],
                    memberKicks: [],
                    memberBans: [],
                    guildUpdates: []
                });
            }

            const actions = guardActions.get(userKey);

            // Eylem türüne göre kayıt yap
            switch (auditLogEntry.action) {
                case 12: // Kanal Silme
                    actions.channelDeletes.push(now);
                    break;
                case 32: // Rol Silme
                    actions.roleDeletes.push(now);
                    break;
                case 21: // Üye Atma (Kick)
                    actions.memberKicks.push(now);
                    break;
                case 22: // Üye Yasaklama (Ban)
                    actions.memberBans.push(now);
                    break;
                case 1: // Sunucu Güncelleme
                    actions.guildUpdates.push(now);
                    break;
            }

            // Eski kayıtları temizle (1 dakikadan eski)
            Object.keys(actions).forEach(key => {
                if (Array.isArray(actions[key])) {
                    actions[key] = actions[key].filter(time => now - time < windowMs);
                }
            });

            // Limit kontrolleri
            let violation = null;
            let limit = 0;

            if (actions.channelDeletes.length > kanalLimit) {
                violation = 'Kanal Silme';
                limit = kanalLimit;
            } else if (actions.roleDeletes.length > rolLimit) {
                violation = 'Rol Silme';
                limit = rolLimit;
            } else if (actions.memberKicks.length > uyeLimit) {
                violation = 'Üye Atma';
                limit = uyeLimit;
            } else if (actions.memberBans.length > banLimit) {
                violation = 'Ban';
                limit = banLimit;
            }

            if (violation) {
                // Yetkiliyi cezalandır
                try {
                    const botMember = guild.members.me;
                    const targetMember = await guild.members.fetch(executor.id);
                    
                    if (botMember.roles.highest.position > targetMember.roles.highest.position) {
                        // Rollerini al
                        await targetMember.setRoles([]);
                        
                        // Log kanalına bildirim gönder
                        const logChannelId = db.getSetting('log_kanali');
                        if (logChannelId) {
                            const logChannel = guild.channels.cache.get(logChannelId);
                            if (logChannel) {
                                const embed = new EmbedBuilder()
                                    .setColor(0xff0000)
                                    .setTitle('🛡️ GUARD KORUMASI AKTİF!')
                                    .setDescription(`**${violation}** limiti aşıldı!`)
                                    .addFields(
                                        { name: 'Saldırgan', value: `${executor.tag} (${executor.id})`, inline: true },
                                        { name: 'Aşilan Limit', value: `${limit} eylem/dakika`, inline: true },
                                        { name: 'Gerçekleşen Eylem', value: `${actions[Object.keys(actions).find(k => k.toLowerCase().includes(violation.toLowerCase()))]?.length || 0}`, inline: true }
                                    )
                                    .setFooter({ text: 'Tüm rolleri alındı ve yetki kaldırıldı.' })
                                    .setTimestamp();
                                
                                await logChannel.send({ embeds: [embed] });
                            }
                        }

                        // Guardianın kendisine DM at
                        try {
                            await executor.send({
                                content: `⚠️ **Guard Koruması Aktif Edildi!**\n\n` +
                                        `\`${violation}\` nedeniyle tüm yetkileriniz kaldırıldı.\n` +
                                        `Limit: ${limit} eylem/dakika\n` +
                                        `Gerçekleşen: ${actions[Object.keys(actions).find(k => k.toLowerCase().includes(violation.toLowerCase()))]?.length || 0} eylem`
                            });
                        } catch (e) {
                            // DM kapalı olabilir
                        }
                    }
                } catch (error) {
                    console.error('Guard ceza hatası:', error);
                }
            }

        } catch (error) {
            console.error('GuildAuditLogEntryCreate hatası:', error);
        }
    }
};
