const { SlashCommandBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('merhaba')
        .setDescription('Kullanıcıya selam verir')
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Selam verilecek kullanıcı')
                .setRequired(false)
        ),
    async execute(interaction) {
        const user = interaction.options.getUser('kullanıcı');
        
        if (user) {
            await interaction.reply(`👋 Merhaba ${user}!`);
        } else {
            await interaction.reply(`👋 Merhaba ${interaction.user}!`);
        }
    },
};
