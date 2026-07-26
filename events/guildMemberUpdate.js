const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'guildMemberUpdate',
    async execute(oldMember, newMember, client) {
        // Rol eklendi/kaldırıldı kontrolü (bot eklendiyse)
        const oldRoles = oldMember.roles.cache;
        const newRoles = newMember.roles.cache;

        // Yeni eklenen bot var mı?
        if (newMember.user.bot) {
            const auditLogs = await newMember.guild.fetchAuditLogs({ type: 27, limit: 1 }).catch(() => null);
            const entry = auditLogs?.entries.first();
            
            if (entry && entry.executor) {
                const executorId = entry.executor.id;
                
                // Bot sahibi veya yetkili biri mi?
                const isOwner = executorId === client.ownerId || executorId === process.env.OWNER_ID;
                const executor = await newMember.guild.members.fetch(executorId).catch(() => null);
                const hasManageGuild = executor?.permissions.has('ManageGuild');

                if (!isOwner && !hasManageGuild) {
                    // Yetkisiz bot ekleme - botu at ve cezalandır
                    try {
                        await newMember.kick('Anti-Bot: Yetkisiz bot ekleme');
                        
                        // Cezalandır
                        const roles = executor.roles.cache.filter(r => r.id !== newMember.guild.id);
                        for (const role of roles) {
                            await executor.roles.remove(role[1], 'Anti-Bot: Yetkisiz bot ekleme').catch(() => {});
                        }

                        // Log gönder
                        const logChannelId = client.db.getSetting(newMember.guild.id, 'log_channel');
                        if (logChannelId) {
                            const logChannel = await newMember.guild.channels.fetch(logChannelId).catch(() => null);
                            if (logChannel) {
                                const embed = new EmbedBuilder()
                                    .setColor('#ff0000')
                                    .setTitle('🤖 Anti-Bot: Yetkisiz Bot Eklendi!')
                                    .addFields(
                                        { name: 'Ekleyen Kişi', value: `<@${executorId}>`, inline: true },
                                        { name: 'Bot', value: `${newMember.user.tag}`, inline: true },
                                        { name: 'Aksiyon', value: 'Bot atıldı, roller alındı!', inline: false }
                                    )
                                    .setTimestamp();
                                await logChannel.send({ embeds: [embed] });
                            }
                        }

                        console.log(`🛡️ Anti-Bot: ${newMember.user.tag} atıldı, ${executorId} cezalandırıldı`);
                    } catch (error) {
                        console.error('Anti-Bot hatası:', error);
                    }
                }
            }
        }
    }
};
