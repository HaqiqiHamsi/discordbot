const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const db = require('../../utils/database');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket-panel')
        .setDescription('Ticket panelini belirlediğiniz kanala oluşturur')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addChannelOption(option => 
            option.setName('kanal')
                .setDescription('Panelin oluşturulacağı kanal')
                .setRequired(true)
        ),
    
    async execute(interaction) {
        const channel = interaction.options.getChannel('kanal');
        
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle('🎫 Destek Talebi Oluştur')
            .setDescription('Aşağıdaki butonlardan birine tıklayarak destek talebi oluşturabilirsiniz.\n\n**Kategoriler:**\n🔹 Genel Destek\n🔸 Şikayet / Bildirim\n💰 Satın Alım / Ödeme\n⭐ Yetkili Başvurusu')
            .setFooter({ text: 'Bot yetkilileri tarafından yönetilmektedir' })
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('ticket_general')
                    .setLabel('Genel Destek')
                    .setStyle(ButtonStyle.Primary)
                    .setEmoji('🔹'),
                new ButtonBuilder()
                    .setCustomId('ticket_complaint')
                    .setLabel('Şikayet / Bildirim')
                    .setStyle(ButtonStyle.Danger)
                    .setEmoji('🔸'),
                new ButtonBuilder()
                    .setCustomId('ticket_payment')
                    .setLabel('Satın Alım / Ödeme')
                    .setStyle(ButtonStyle.Success)
                    .setEmoji('💰'),
                new ButtonBuilder()
                    .setCustomId('ticket_staff')
                    .setLabel('Yetkili Başvurusu')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('⭐')
            );

        try {
            await channel.send({ embeds: [embed], components: [row] });
            await interaction.reply({ content: '✅ Ticket paneli başarıyla oluşturuldu!', ephemeral: true });
        } catch (error) {
            console.error('Panel oluşturma hatası:', error);
            await interaction.reply({ content: '❌ Panel oluşturulurken bir hata oluştu!', ephemeral: true });
        }
    }
};
