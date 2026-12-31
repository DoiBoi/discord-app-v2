const { SlashCommandBuilder,
    InteractionContextType,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonStyle,
    ButtonBuilder,
    MessageFlags
} = require('discord.js');
const { emojis } = require('../../utils/config');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('pptos')
        .setDescription('Sends a paypal TOS default message')
        .setContexts(InteractionContextType.Guild, InteractionContextType.BotDM, InteractionContextType.PrivateChannel),
    async execute(interaction) {
        await interaction.reply({ content: `# Please review instructions __carefully__ ${emojis.flashing_warning}\nPing me if you know for sure that you can follow **__all of it__**!\n\n<:paypal:${emojis.paypal}> **Follow this when you send:**\n- __Screen record__\n- Use __Mobile app__\n- Ensure__ "Receiver gets" USD__\n- Select __Friends & Family__\n- Use __Paypal balance__\n- Show __Receipt page__`, flags: MessageFlags.Ephemeral });
    }
}
