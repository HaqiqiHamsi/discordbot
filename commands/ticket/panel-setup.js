const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const db = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket-panel')
        .setDescription('Gelişmiş Ticket Panelini oluşturur (Roller, Kanallar ve İzinler otomatik ayarlanır).')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        await interaction.deferReply({ ephemeral: true });

        const { guild } = interaction;
        const owner = interaction.user;

        try {
            // 1. ROLLERİ OLUŞTUR / KONTROL ET
            const rolesConfig = [
                { name: '🎫 Ticket Yöneticisi', color: 'Red', permissions: ['ManageChannels', 'ManageRoles'] },
                { name: '🛡️ Destek Ekibi', color: 'Blue', permissions: ['SendMessages', 'ReadMessageHistory'] },
                { name: '⏳ Ticket Bekliyor', color: 'Grey', permissions: [] }
            ];

            const createdRoles = {};

            for (const r of rolesConfig) {
                let role = guild.roles.cache.find(role => role.name === r.name);
                if (!role) {
                    role = await guild.roles.create({
                        name: r.name,
                        color: r.color,
                        permissions: r.permissions,
                        reason: 'Ticket Sistemi Otomatik Kurulumu'
                    });
                    createdRoles[r.name] = role.id;
                } else {
                    createdRoles[r.name] = role.id;
                }
            }

            const managerRole = guild.roles.cache.get(createdRoles['🎫 Ticket Yöneticisi']);
            const supportRole = guild.roles.cache.get(createdRoles['🛡️ Destek Ekibi']);
            const waitingRole = guild.roles.cache.get(createdRoles['⏳ Ticket Bekliyor']);

            // 2. KATEGORİLERİ OLUŞTUR
            const categoriesConfig = [
                { name: '📂 Genel Destek', type: 'general' },
                { name: '📢 Şikayet & Bildirim', type: 'complaint' },
                { name: '💰 Satın Alım & Ödeme', type: 'payment' },
                { name: '📝 Yetkili Başvurusu', type: 'staff' }
            ];

            const categoryMap = {};

            for (const cat of categoriesConfig) {
                let category = guild.channels.cache.find(c => c.name === cat.name && c.type === 4); // 4 = GUILD_CATEGORY
                
                if (!category) {
                    category = await guild.channels.create({
                        name: cat.name,
                        type: 4, // Category
                        permissionOverwrites: [
                            {
                                id: guild.id, // @everyone
                                deny: ['ViewChannel']
                            },
                            {
                                id: managerRole.id,
                                allow: ['ViewChannel', 'ManageChannels', 'SendMessages']
                            },
                            {
                                id: supportRole.id,
                                allow: ['ViewChannel', 'SendMessages']
                            }
                        ],
                        reason: 'Ticket Kategori Oluşturma'
                    });
                }
                categoryMap[cat.type] = category.id;
            }

            // 3. LOG KANALINI OLUŞTUR
            let logChannel = guild.channels.cache.find(c => c.name === 'ticket-logları');
            if (!logChannel) {
                logChannel = await guild.channels.create({
                    name: 'ticket-logları',
                    type: 0, // Text Channel
                    parent: Object.values(categoryMap)[0], // İlk kategoriye koy
                    permissionOverwrites: [
                        { id: guild.id, deny: ['ViewChannel'] },
                        { id: managerRole.id, allow: ['ViewChannel', 'SendMessages'] }
                    ],
                    reason: 'Ticket Log Kanalı'
                });
            }

            // Veritabanına kaydet
            db.prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)`).run(
                'ticket_panel_channel', 
                JSON.stringify({
                    channelId: interaction.channel.id,
                    messageId: null, // Sonra güncellenecek
                    categories: categoryMap,
                    roles: createdRoles,
                    logChannelId: logChannel.id
                })
            );

            // 4. PANEL MESAJINI OLUŞTUR VE GÖNDER
            const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder } = require('discord.js');
            
            const embed = new EmbedBuilder()
                .setTitle('🎫 Destek Talebi Oluştur')
                .setDescription('Aşağıdaki menüden veya butonlardan size uygun olan kategoriyi seçerek bilet oluşturun.\n\n⚠️ **Lütfen gereksiz yere bilet açmayınız!**')
                .setColor('Blurple')
                .addFields(
                    { name: '📂 Genel Destek', value: 'Genel sorularınız ve yardım talepleriniz.', inline: true },
                    { name: '📢 Şikayet', value: 'Bir kullanıcıyı veya durumu şikayet edin.', inline: true },
                    { name: '💰 Ödeme', value: 'Satın alma ve ödeme sorunları.', inline: true },
                    { name: '📝 Yetkili Ol', value: 'Ekibimize katılmak için başvurun.', inline: true }
                )
                .setFooter({ text: 'Otomatik Ticket Sistemi v2.0' })
                .setTimestamp();

            const rowMenu = new ActionRowBuilder().addComponents(
                new StringSelectMenuBuilder()
                    .setCustomId('ticket_category_select')
                    .setPlaceholder('Bir kategori seçin...')
                    .addOptions([
                        { label: 'Genel Destek', description: 'Genel sorular için', value: 'general', emoji: '📂' },
                        { label: 'Şikayet', description: 'Şikayet bildirmek için', value: 'complaint', emoji: '📢' },
                        { label: 'Ödeme', description: 'Ödeme sorunları için', value: 'payment', emoji: '💰' },
                        { label: 'Yetkili Başvuru', description: 'Başvuru yapmak için', value: 'staff', emoji: '📝' }
                    ])
            );

            const rowButtons = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('ticket_open_general').setLabel('Genel Destek').setStyle(ButtonStyle.Primary).setEmoji('📂'),
                new ButtonBuilder().setCustomId('ticket_open_complaint').setLabel('Şikayet').setStyle(ButtonStyle.Danger).setEmoji('📢'),
                new ButtonBuilder().setCustomId('ticket_open_payment').setLabel('Ödeme').setStyle(ButtonStyle.Success).setEmoji('💰'),
                new ButtonBuilder().setCustomId('ticket_open_staff').setLabel('Yetkili Ol').setStyle(ButtonStyle.Secondary).setEmoji('📝')
            );

            const sentMessage = await interaction.channel.send({
                content: `🔔 **${owner}**, ticket sistemi başarıyla kuruldu! Roller, kategoriler ve izinler otomatik olarak ayarlandı.`,
                embeds: [embed],
                components: [rowMenu, rowButtons]
            });

            // Mesaj ID'sini güncelle
            const currentSettings = JSON.parse(db.prepare(`SELECT value FROM settings WHERE key = 'ticket_panel_channel'`).get().value);
            currentSettings.messageId = sentMessage.id;
            db.prepare(`UPDATE settings SET value = ? WHERE key = 'ticket_panel_channel'`).run(JSON.stringify(currentSettings));

            return interaction.editReply({
                content: '✅ **Kurulum Başarılı!**\n\nTüm roller, kategoriler ve log kanalı oluşturuldu.\nPanel mesajı bu kanala gönderildi.',
                components: []
            });

        } catch (error) {
            console.error('Ticket Panel Kurulum Hatası:', error);
            return interaction.editReply({
                content: `❌ Bir hata oluştu: ${error.message}\nLütfen botun yetkilerini kontrol edin.`
            });
        }
    }
};
