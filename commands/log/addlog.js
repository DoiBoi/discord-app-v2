const {
  SlashCommandBuilder,
  InteractionContextType,
  MessageFlags,
} = require("discord.js");
const { appendLog, Currency, isValidDate } = require("../../utils/log");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("addprofit")
    .setDescription("Add's profit to the log")
    .addNumberOption((option) =>
      option
        .setName("amount")
        .setDescription("The amount to add to log")
        .setRequired(true),
    )
    .addStringOption((option) =>
      option
        .setName("currency")
        .setDescription("The currency to add it to")
        .setRequired(true)
        .setChoices(
          { name: "USD", value: Currency.USD },
          { name: "RBX", value: Currency.RBX },
        ),
    )
    .addStringOption((option) =>
      option
        .setName("date")
        .setDescription("The date to add it to (Format: YYYY-MM-DD)")
        .setRequired(false),
    )
    .setContexts(
      InteractionContextType.BotDM,
      InteractionContextType.Guild,
      InteractionContextType.PrivateChannel,
    ),
  async execute(interaction) {
    const amount = interaction.options.getNumber("amount");
    const currency = interaction.options.getString("currency");
    const date = interaction.options.getString("date")?.trim() || undefined;

    if (date && !isValidDate(date)) {
      return interaction.reply({
        content: "Invalid date. Use the format `YYYY-MM-DD`, e.g. `2027-01-02`.",
        flags: MessageFlags.Ephemeral,
      });
    }

    const data = await appendLog(amount, currency, date);
    const total =
      currency === Currency.USD ? data.amount_usd : data.amount_rbx;

    await interaction.reply({
      content: `Added \`${amount}\` ${currency.toUpperCase()} to \`${data.date}\` (day total: \`${total}\`)`,
      flags: MessageFlags.Ephemeral,
    });
  },
};
