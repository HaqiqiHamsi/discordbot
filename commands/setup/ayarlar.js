const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ayarlar')
        .setDescription('Bot ayarlarını yönetir (Sadece Bot Sahibi)')
        .addSubcommand(sub => sub
            .setName('mta-sunucu')
            .setDescription('MTA sunucu IP ve portunu ayarla')
            .addStringOption(opt => opt.setName('ip').setDescription('Sunucu IP adresi').setRequired(true))
            .addIntegerOption(opt => opt.setName('port').setDescription('Sunucu portu').setRequired(true)))
        .addSubcommand(sub => sub
            .setName('bakim-kanali')
            .setDescription('Bakım durumu bildirim kanalını ayarla')
            .addChannelOption(opt => opt.setName('kanal').setDescription('Bildirim kanalı').addTypes(0).setRequired(true)))
        .addSubcommand(sub => sub
            .setName('log-kanali')
            .setDescription('Log kanalını ayarla')
            .addChannelOption(opt => opt.setName('kanal').setDescription('Log kanalı').addTypes(0).setRequired(true)))
        .addSubcommand(sub => sub
            .setName('hosgeldin-kanali')
            .setDescription('Hoşgeldin kanalını ayarla')
            .addChannelOption(opt => opt.setName('kanal').setDescription('Hoşgeldin kanalı').addTypes(0).setRequired(true)))
        .addSubcommand(sub => sub
            .setName('sayaç-kanali')
            .setDescription('Sayaç kanalını ayarla')
            .addChannelOption(opt => opt.setName('kanal').setDescription('Sayaç kanalı').addTypes(0).setRequired(true))
            .addIntegerOption(opt => opt.setName('hedef').setDescription('Hedef üye sayısı').setRequired(true)))
        .addSubcommand(sub => sub
            .setName('oto-rol')
            .setDescription('Otomatik rolü ayarla')
            .addRoleOption(opt => opt.setName('rol').setDescription('Verilecek rol').setRequired(true)))
        .addSubcommand(sub => sub
            .setName('guard-limit')
            .setDescription('Guard limitlerini ayarla')
            .addIntegerOption(opt => opt.setName('kanal-silme').setDescription('Kanal silme limiti (dakikada)').setMinValue(1).setMaxValue(10))
            .addIntegerOption(opt => opt.setName('rol-silme').setDescription('Rol silme limiti (dakikada)').setMinValue(1).setMaxValue(10))
            .addIntegerOption(opt => opt.setName('uye-atma').setDescription('Üye atma limiti (dakikada)').setMinValue(1).setMaxValue(20))
            .addIntegerOption(opt => opt.setName('ban-limiti').setDescription('Ban limiti (dakikada)').setMinValue(1).setMaxValue(10)))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        
        // Sadece bot sahibi kullanabilir
        const ownerId = process.env.OWNER_ID;
        if (!ownerId || interaction.user.id !== ownerId) {
            return interaction.reply({ 
                content: '❌ Bu komutu sadece bot sahibi kullanabilir!', 
                ephemeral: true 
            });
        }

        try {
            switch (subcommand) {
                case 'mta-sunucu': {
                    const ip = interaction.options.getString('ip');
                    const port = interaction.options.getInteger('port');
                    
                    db.prepare(`
                        INSERT OR REPLACE INTO settings (key, value) 
                        VALUES ('mta_server_ip', ?)
                    `).run(`${ip}:${port}`);
                    
                    return interaction.reply({
                        content: `✅ MTA sunucu ayarlandı: \`${ip}:${port}\``,
                        ephemeral: true
                    });
                }

                case 'bakim-kanali': {
                    const channel = interaction.options.getChannel('kanal');
                    
                    db.prepare(`
                        INSERT OR REPLACE INTO settings (key, value) 
                        VALUES ('bakim_kanali', ?)
                    `).run(channel.id);
                    
                    return interaction.reply({
                        content: `✅ Bakım bildirim kanalı ayarlandı: ${channel}`,
                        ephemeral: true
                    });
                }

                case 'log-kanali': {
                    const channel = interaction.options.getChannel('kanal');
                    
                    db.prepare(`
                        INSERT OR REPLACE INTO settings (key, value) 
                        VALUES ('log_kanali', ?)
                    `).run(channel.id);
                    
                    return interaction.reply({
                        content: `✅ Log kanalı ayarlandı: ${channel}`,
                        ephemeral: true
                    });
                }

                case 'hosgeldin-kanali': {
                    const channel = interaction.options.getChannel('kanal');
                    
                    db.prepare(`
                        INSERT OR REPLACE INTO settings (key, value) 
                        VALUES ('hosgeldin_kanali', ?)
                    `).run(channel.id);
                    
                    return interaction.reply({
                        content: `✅ Hoşgeldin kanalı ayarlandı: ${channel}`,
                        ephemeral: true
                    });
                }

                case 'sayaç-kanali': {
                    const channel = interaction.options.getChannel('kanal');
                    const hedef = interaction.options.getInteger('hedef');
                    
                    db.prepare(`
                        INSERT OR REPLACE INTO settings (key, value) 
                        VALUES ('sayac_kanali', ?)
                    `).run(channel.id);
                    
                    db.prepare(`
                        INSERT OR REPLACE INTO settings (key, value) 
                        VALUES ('sayac_hedef', ?)
                    `).run(hedef.toString());
                    
                    return interaction.reply({
                        content: `✅ Sayaç kanalı ayarlandı: ${channel} (Hedef: ${hedef})`,
                        ephemeral: true
                    });
                }

                case 'oto-rol': {
                    const role = interaction.options.getRole('rol');
                    
                    db.prepare(`
                        INSERT OR REPLACE INTO settings (key, value) 
                        VALUES ('oto_rol', ?)
                    `).run(role.id);
                    
                    return interaction.reply({
                        content: `✅ Otomatik rol ayarlandı: ${role.name}`,
                        ephemeral: true
                    });
                }

                case 'guard-limit': {
                    const kanalSilme = interaction.options.getInteger('kanal-silme');
                    const rolSilme = interaction.options.getInteger('rol-silme');
                    const uyeAtma = interaction.options.getInteger('uye-atma');
                    const banLimiti = interaction.options.getInteger('ban-limiti');
                    
                    if (kanalSilme) {
                        db.prepare(`
                            INSERT OR REPLACE INTO settings (key, value) 
                            VALUES ('guard_kanal_limit', ?)
                        `).run(kanalSilme.toString());
                    }
                    
                    if (rolSilme) {
                        db.prepare(`
                            INSERT OR REPLACE INTO settings (key, value) 
                            VALUES ('guard_rol_limit', ?)
                        `).run(rolSilme.toString());
                    }
                    
                    if (uyeAtma) {
                        db.prepare(`
                            INSERT OR REPLACE INTO settings (key, value) 
                            VALUES ('guard_uye_limit', ?)
                        `).run(uyeAtma.toString());
                    }
                    
                    if (banLimiti) {
                        db.prepare(`
                            INSERT OR REPLACE INTO settings (key, value) 
                            VALUES ('guard_ban_limit', ?)
                        `).run(banLimiti.toString());
                    }
                    
                    return interaction.reply({
                        content: `✅ Guard limitleri güncellendi!\n` +
                                `📁 Kanal silme: ${kanalSilme || 'Değişmedi'}\n` +
                                `🎭 Rol silme: ${rolSilme || 'Değişmedi'}\n` +
                                `👤 Üye atma: ${uyeAtma || 'Değişmedi'}\n` +
                                `🔨 Ban limiti: ${banLimiti || 'Değişmedi'}`,
                        ephemeral: true
                    });
                }
            }
        } catch (error) {
            console.error('Ayarlar komutu hatası:', error);
            return interaction.reply({
                content: '❌ Bir hata oluştu: ' + error.message,
                ephemeral: true
            });
        }
    }
};
