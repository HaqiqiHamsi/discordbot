const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('avatar')
        .setDescription('Bir kullanıcının profil fotoğrafını gösterir.')
        .addUserOption(option =>
            option.setName('kullanıcı')
                .setDescription('Profil fotoğrafı gösterilecek kullanıcı (isteğe bağlı)')
                .setRequired(false)
        ),

    async execute(interaction) {
        const user = interaction.options.getUser('kullanıcı') || interaction.user;
        
        const avatarUrl = user.displayAvatarURL({ size: 1024, dynamic: true });
        
        const embed = new EmbedBuilder()
            .setColor('#0099ff')
            .setTitle(`${user.tag} - Profil Fotoğrafı`)
            .setImage(avatarUrl)
            .setFooter({ text: `İndirmek için sağ tıklayın veya linke gidin` })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    }
};
