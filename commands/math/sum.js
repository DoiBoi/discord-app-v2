const { SlashCommandBuilder, InteractionContextType } = require("discord.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("sum")
    .setDescription("Calculates the sum of numbers in a message")
    .setContexts(
      InteractionContextType.Guild,
      InteractionContextType.BotDM,
      InteractionContextType.PrivateChannel,
    )
    .addStringOption((option) =>
      option
        .setName("input")
        .setDescription("The input text to calculate the sum from")
        .setRequired(true),
    ),

  async execute(interaction) {
    const input = interaction.options.getString("input");
    const sum = calculateSum(input);
    await interaction.reply(`The sum is: ${sum}`);
  },
};

const calculateSum = (input) => {
  const regEx = /(?<![\w.])\d+(?:,\d{3})*(?:\.\d+)?k?(?!\w)/g;
  const match = input.match(regEx);
  if (!match) return null;

  const sum = match.reduce((total, str) => {
    const num = parseFloat(str.replace(/,/g, ""));
    return total + (str.endsWith("k") ? num * 1000 : num);
  }, 0);

  return Math.round(sum * 100) / 100;
};
