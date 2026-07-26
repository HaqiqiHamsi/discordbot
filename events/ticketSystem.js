const { Events, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ModalBuilder, TextInputBuilder, TextInputStyle, PermissionFlagsBits, StringSelectMenuBuilder } = require('discord.js');
const db = require('../utils/database');

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    // Ticket buton tıklamaları
    if (interaction.isButton()) {
      if (interaction.customId.startsWith('ticket_open_') || interaction.customId.startsWith('ticket_')) {
        return handleTicketButton(interaction);
      }
      
      // Ticket içi butonlar (kapat, kilitle, devral, vb.)
      if (['ticket_close', 'ticket_lock', 'ticket_unlock', 'ticket_claim', 'ticket_close_confirm', 'ticket_close_cancel'].includes(interaction.customId)) {
        return handleTicketAction(interaction);
      }
    }

    // Select Menu
    if (interaction.isStringSelectMenu()) {
      if (interaction.customId === 'ticket_category_select') {
        return handleSelectMenu(interaction);
      }
    }
    
    // Modal gönderimi (form cevabı)
    if (interaction.isModalSubmit()) {
      if (interaction.customId.startsWith('ticket_modal_')) {
        return handleModalSubmit(interaction);
      }
    }
  }
};

async function handleSelectMenu(interaction) {
  const categoryId = interaction.values[0];
  interaction.customId = `ticket_open_${categoryId}`;
  await handleTicketButton(interaction);
}

async function handleTicketButton(interaction) {
  const { guild, user } = interaction;
  
  // Kategori isimleri
  const categories = {
    general: 'Genel Destek',
    complaint: 'Şikayet / Bildirim',
    payment: 'Satın Alım / Ödeme',
    staff: 'Yetkili Başvurusu'
  };

  // Açma butonu kontrolü
  let categoryId = interaction.customId.replace('ticket_open_', '');
  if (!categories[categoryId] && !['ticket_claim', 'ticket_lock', 'ticket_unlock', 'ticket_close', 'ticket_close_confirm', 'ticket_close_cancel'].includes(interaction.customId)) {
    return;
  }

  const categoryTitle = categories[categoryId] || 'Destek';

  // Karaliste kontrolü
  const blacklisted = db.get(
    'SELECT * FROM ticket_blacklist WHERE user_id = ? AND guild_id = ?',
    [user.id, guild.id]
  );

  if (blacklisted) {
    return interaction.reply({
      content: '❌ Bilet açmanız engellenmiştir. Sebep: ' + blacklisted.reason,
      ephemeral: true
    });
  }

  // Aktif bilet sayısını kontrol et
  const settings = db.get('SELECT * FROM ticket_settings WHERE guild_id = ?', [guild.id]);
  if (!settings) {
    // Varsayılan ayarlar
    const defaultSettings = {
      max_tickets: 1,
      support_role: null
    };
    // İlk kurulum değilse panel-setup kullanılmış olmalı
    return interaction.reply({ content: '❌ Ticket sistemi henüz yapılandırılmamış! `/ticket-panel` komutu ile kurulum yapın.', ephemeral: true });
  }

  const maxTickets = settings.max_tickets || 1;
  const openTickets = db.all(
    'SELECT * FROM tickets WHERE user_id = ? AND guild_id = ? AND status = ?',
    [user.id, guild.id, 'open']
  );

  if (openTickets.length >= maxTickets) {
    return interaction.reply({
      content: `❌ Zaten ${openTickets.length} açık biletiniz var. Maksimum limit: ${maxTickets}`,
      ephemeral: true
    });
  }

  // Form modalını göster
  const modal = new ModalBuilder()
    .setCustomId(`ticket_modal_${categoryId}`)
    .setTitle(`${categoryTitle} - Destek Talebi`);

  const subjectInput = new TextInputBuilder()
    .setCustomId('subject')
    .setLabel('Konu')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Sorununuz kısaca nedir?')
    .setRequired(true)
    .setMaxLength(100);

  const descriptionInput = new TextInputBuilder()
    .setCustomId('description')
    .setLabel('Detaylı Açıklama')
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('Sorununuzu detaylıca anlatın...')
    .setRequired(true)
    .setMaxLength(1000);

  const optionalInput = new TextInputBuilder()
    .setCustomId('optional')
    .setLabel('Ek Bilgi (İsteğe Bağlı)')
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('Oyun ID, ekran görüntüsü linki vb.')
    .setRequired(false)
    .setMaxLength(500);

  modal.addComponents(
    new ActionRowBuilder().addComponents(subjectInput),
    new ActionRowBuilder().addComponents(descriptionInput),
    new ActionRowBuilder().addComponents(optionalInput)
  );

  await interaction.showModal(modal);
}

async function handleModalSubmit(interaction) {
  const { guild, user } = interaction;
  const categoryId = interaction.customId.replace('ticket_modal_', '');
  
  const subject = interaction.fields.getTextInputValue('subject');
  const description = interaction.fields.getTextInputValue('description');
  const optional = interaction.fields.getTextInputValue('optional') || 'Yok';

  const settings = db.get('SELECT * FROM ticket_settings WHERE guild_id = ?', [guild.id]);
  if (!settings) {
    return interaction.reply({ content: '❌ Ticket sistemi yapılandırılmamış!', ephemeral: true });
  }

  try {
    // Kanal ismi oluştur
    const ticketNumber = Math.floor(Math.random() * 9000) + 1000;
    const channelName = `ticket-${user.username.toLowerCase().replace(/[^a-z0-9]/g, '')}-${ticketNumber}`;

    // Kategori ve izinler
    const category = await guild.channels.fetch(settings.ticket_category);
    
    const channel = await guild.channels.create({
      name: channelName,
      type: 0,
      parent: category.id,
      topic: `${user.tag} - ${subject}`,
      permissionOverwrites: [
        {
          id: guild.id,
          deny: [PermissionFlagsBits.ViewChannel]
        },
        {
          id: user.id,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
        },
        {
          id: settings.support_role,
          allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
        }
      ]
    });

    // Bileti veritabanına kaydet
    const now = Date.now();
    db.run(
      `INSERT INTO tickets (channel_id, guild_id, user_id, category, created_at, status) VALUES (?, ?, ?, ?, ?, ?)`,
      [channel.id, guild.id, user.id, categoryId, now, 'open']
    );

    // Karşılama mesajı
    const embed = new EmbedBuilder()
      .setTitle(`🎫 ${subject}`)
      .setDescription(`**Açan:** ${user}\n**Kategori:** ${categoryId}\n**Tarih:** <t:${Math.floor(now / 1000)}:R>\n\n**Açıklama:**\n${description}\n\n**Ek Bilgi:** ${optional}`)
      .setColor('#0099ff')
      .setFooter({ text: `Ticket ID: ${ticketNumber}` })
      .setTimestamp();

    const actionRow = new ActionRowBuilder()
      .addComponents(
        new ButtonBuilder()
          .setCustomId('ticket_claim')
          .setLabel('🙋 Devral')
          .setStyle(ButtonStyle.Primary),
        new ButtonBuilder()
          .setCustomId('ticket_lock')
          .setLabel('🔒 Kilitle')
          .setStyle(ButtonStyle.Secondary),
        new ButtonBuilder()
          .setCustomId('ticket_close')
          .setLabel('🔐 Kapat')
          .setStyle(ButtonStyle.Danger)
      );

    await channel.send({
      content: `${user} ${'<@&' + settings.support_role + '>'}`,
      embeds: [embed],
      components: [actionRow]
    });

    await interaction.reply({
      content: `✅ Biletiniz başarıyla oluşturuldu! ${channel}`,
      ephemeral: true
    });

  } catch (error) {
    console.error('Bilet oluşturulurken hata:', error);
    await interaction.reply({ content: '❌ Bilet oluşturulurken bir hata oluştu!', ephemeral: true });
  }
}

async function handleTicketAction(interaction) {
  const { guild, user, channel } = interaction;
  
  // Yetki kontrolü
  const settings = db.get('SELECT * FROM ticket_settings WHERE guild_id = ?', [guild.id]);
  if (!settings) return;

  const member = await guild.members.fetch(user.id);
  const supportRole = guild.roles.cache.get(settings.support_role);
  
  if (!member.roles.cache.has(settings.support_role) && !member.permissions.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({ content: '❌ Bu işlem için yetkiniz yok!', ephemeral: true });
  }

  switch (interaction.customId) {
    case 'ticket_claim':
      await handleClaim(interaction, channel, user);
      break;
    case 'ticket_lock':
      await handleLock(interaction, channel, true);
      break;
    case 'ticket_unlock':
      await handleLock(interaction, channel, false);
      break;
    case 'ticket_close':
      await handleClose(interaction, channel, settings);
      break;
    case 'ticket_close_confirm':
      await handleCloseConfirm(interaction, channel, settings);
      break;
    case 'ticket_close_cancel':
      await interaction.reply({ content: '❌ Bilet kapatma işlemi iptal edildi.', ephemeral: true });
      break;
  }
}

async function handleClaim(interaction, channel, user) {
  // Bileti devral
  db.run(`UPDATE tickets SET claimed_by = ? WHERE channel_id = ?`, [user.id, channel.id]);

  await interaction.reply({
    content: `✅ ${user} bu biletle ilgileniyor.`,
    ephemeral: false
  });
}

async function handleLock(interaction, channel, lock) {
  if (lock) {
    await channel.permissionOverwrites.edit(interaction.guild.id, { SendMessages: false });
    await interaction.reply({ content: '🔒 Bilet kilitlendi. Sadece yetkililer yazabilir.', ephemeral: false });
  } else {
    await channel.permissionOverwrites.edit(interaction.guild.id, { SendMessages: null });
    await interaction.reply({ content: '🔓 Bilet kilidi açıldı.', ephemeral: false });
  }
}

async function handleClose(interaction, channel, settings) {
  // Onay butonları
  const confirmRow = new ActionRowBuilder()
    .addComponents(
      new ButtonBuilder()
        .setCustomId('ticket_close_confirm')
        .setLabel('✅ Evet, Kapat')
        .setStyle(ButtonStyle.Danger),
      new ButtonBuilder()
        .setCustomId('ticket_close_cancel')
        .setLabel('❌ İptal')
        .setStyle(ButtonStyle.Secondary)
    );

  const confirmMsg = await interaction.reply({
    content: '⚠️ Bu bileti kapatmak istediğinize emin misiniz?',
    components: [confirmRow],
    fetchReply: true
  });

  // Buton dinleyicisi (basit implementasyon)
  const collector = confirmMsg.createMessageComponentCollector({ time: 30000 });

  collector.on('collect', async i => {
    if (i.user.id !== interaction.user.id) return;
    await i.deferUpdate();

    if (i.customId === 'ticket_close_confirm') {
      await handleCloseConfirm(i, channel, settings);
    }

    collector.stop();
  });

  collector.on('end', () => {
    confirmMsg.edit({ components: [] }).catch(() => {});
  });
}

async function handleCloseConfirm(interaction, channel, settings) {
  const { guild } = interaction;
  
  // Transcript oluştur (basit metin formatı)
  const transcript = await generateTranscript(channel);
  
  // Log kanalına gönder
  const logChannel = guild.channels.cache.get(settings.log_channel);
  if (logChannel) {
    const ticket = db.get('SELECT * FROM tickets WHERE channel_id = ?', [channel.id]);
    const logEmbed = new EmbedBuilder()
      .setTitle('🔐 Bilet Kapatıldı')
      .setDescription(`Kanal: ${channel}\nKapan: ${interaction.user}\nSüre: <t:${Math.floor(Date.now() / 1000)}:R>`)
      .addFields({ name: 'Transcript', value: transcript.substring(0, 1024) || 'Yok' })
      .setColor('#ff0000')
      .setTimestamp();
    
    await logChannel.send({ 
      embeds: [logEmbed],
      files: [{ attachment: Buffer.from(transcript), name: `transcript-${channel.name}.txt` }]
    });
  }

  // Veritabanını güncelle
  db.run(
    `UPDATE tickets SET status = ?, closed_at = ?, closed_by = ? WHERE channel_id = ?`,
    ['closed', Date.now(), interaction.user.id, channel.id]
  );

  await interaction.followUp({ content: '🔐 Bilet kapatılıyor...', ephemeral: true });
  
  // Kullanıcıya DM ile transcript gönder
  if (ticket) {
    try {
      const dmUser = await interaction.client.users.fetch(ticket.user_id);
      await dmUser.send({
        content: 'Destek talebiniz kapatıldı. İşte konuşma geçmişi:',
        files: [{ attachment: Buffer.from(transcript), name: `transcript-${channel.name}.txt` }]
      });
    } catch (e) {
      console.log('DM gönderilemedi:', e);
    }
  }

  // 5 saniye sonra kanalı sil
  setTimeout(async () => {
    await channel.delete();
  }, 5000);
}

async function generateTranscript(channel) {
  // Basit transcript oluşturma
  const messages = await channel.messages.fetch({ limit: 100 });
  let transcript = `TRANSCRIPT: ${channel.name}\n`;
  transcript += `Generated: ${new Date().toLocaleString('tr-TR')}\n\n`;
  transcript += '='.repeat(50) + '\n\n';

  messages.reverse().forEach(msg => {
    transcript += `[${msg.createdAt.toLocaleString('tr-TR')}] ${msg.author.tag}: ${msg.content}\n`;
    if (msg.attachments.size > 0) {
      msg.attachments.forEach(att => {
        transcript += `  📎 Ek: ${att.url}\n`;
      });
    }
  });

  return transcript;
}
