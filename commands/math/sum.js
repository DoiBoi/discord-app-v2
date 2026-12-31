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
    )
    .addBooleanOption((option) =>
      option.setName("general").setDescription("Is this a generic sum?"),
    ),

  async execute(interaction) {
    const input = interaction.options.getString("input");
    const generic = interaction.options.getBoolean("general");
    const sum = generic ? calculateSum(input) : calculateRBXSum(input);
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

const calculateRBXSum = (input) => {
  let sum = 0.0;
  if (input.length > 0 && !isNaN(parseInt(input[0], 10))) {
    input = "a " + input;
  }
  const regEx =
    / [0-9]+,[0-9]+ | [0-9]+,[0-9]+| [0-9]+k | [0-9]+k| [0-9]+.[0-9]+k?| \b[0-9]+ | \b[0-9]+| \b[0-9]+,[0-9]+ |-[0-9]+:|^[0-9]+$|^[0-9]+ |^[0-9]+,[0-9]+/gm;
  let match = input.match(regEx);
  if (!match) return null;
  match = match.map((str) => {
    str = str
      .replace(" ", "")
      .replace("-", "")
      .replace(":", "")
      .replace(",", "");
    if (str.includes("k")) {
      str = str.replace("k", "");
      return parseFloat(str.replace(",", ".")) * 1000;
    }
    return parseFloat(str.replace(",", "."));
  });
  match.map((num) => (sum += num));
  return sum;
};
