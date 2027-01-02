const {
  SlashCommandBuilder,
  InteractionContextType,
  MessageFlags,
  ButtonStyle,
} = require("discord.js");
const { getMonthReport } = require("../../utils/log");
const { ButtonBuilder } = require("discord.js");
const { ActionRowBuilder } = require("discord.js");
const { getMonth } = require("date-fns");

// function formatLog(log, weekBool = false) {
//   if (weekBool) {
//     return (
//       "```" +
//       log.reduce(
//         (acc, curr) =>
//           acc + `${new Date(curr.date).toDateString()}: ${curr.amount}\n`,
//         "",
//       ) +
//       `Total for this week: ${log.reduce((acc, curr) => acc + curr.amount, 0)}` +
//       "```"
//     );
//   }
//   return log.reduce(
//     (acc, curr, index) =>
//       acc +
//       `${index + 1}. ${curr.amount} at ${new Date(curr.date).toLocaleString()}\n`,
//     "",
//   );
// }

// module.exports = {
//   data: new SlashCommandBuilder()
//     .setName("getprofit")
//     .setDescription("Gets log of profit")
//     .addStringOption((option) =>
//       option
//         .setName("date")
//         .setDescription(
//           "Finds log for a specific date (Format option DD/MM/YYYY)",
//         ),
//     )
//     .addBooleanOption((option) =>
//       option
//         .setName("week")
//         .setDescription("Toggle to show week-by-week summary"),
//     )
//     .setContexts(
//       InteractionContextType.BotDM,
//       InteractionContextType.Guild,
//       InteractionContextType.PrivateChannel,
//     ),
//   async execute(interaction) {
//     let index = 0;
//     const date = interaction.options.getString("date");
//     const weekBoolean = interaction.options.getBoolean("week");

//     if (date) {
//       const [day, month, year] = date.split("/").map(Number);

//       const dateObject = new Date(year, month - 1, day);
//     }

//     let rightButton, leftButton;
//     const params = {};
//     if (weekBoolean) {
//       params.week = index;
//     } else {
//       params.index = index;
//     }
//     if (date) {
//       params.date = date
//     }
//     let { data, count } = {};

//     if (weekBoolean) {
//       ({ data, count } = await getWeekReport(index));
//     } else {
//       ({ data, count } = await getLog(params));
//     }

//     leftButton = new ButtonBuilder()
//       .setCustomId("left")
//       .setStyle(ButtonStyle.Primary)
//       .setEmoji("⬅️")
//       .setDisabled(true);

//     rightButton = new ButtonBuilder()
//       .setCustomId("right")
//       .setStyle(ButtonStyle.Primary)
//       .setEmoji("➡️");

//     if (index + 1 > count) {
//       rightButton.setDisabled(true);
//     }

//     const response = await interaction.reply({
//       content: formatLog(data, weekBoolean),
//       flags: MessageFlags.Ephemeral,
//       components: [
//         new ActionRowBuilder().setComponents(leftButton, rightButton),
//       ],
//     });

//     filter = (i) => i.user.id === interaction.user.id;

//     const collector = response.createMessageComponentCollector({
//       filter,
//       time: 60_000,
//     });

//     collector.on("collect", async (i) => {
//       if (i.customId.includes("left")) {
//         index -= 1;
//         if (index - 1 < 0) {
//           leftButton.setDisabled(true);
//         }
//       } else if (i.customId.includes("right")) {
//         index += 1;
//         if (index + 1 > count) {
//           rightButton.setDisabled(true);
//         }
//       }

//       if (weekBoolean) {
//         ({ data, count } = await getWeekReport(index));
//       } else {
//         ({ data, count } = await getLog(params));
//       }

//       await i.update({
//         content: formatLog(data, weekBoolean),
//         flags: MessageFlags.Ephemeral,
//         components: [
//           new ActionRowBuilder().setComponents(leftButton, rightButton),
//         ],
//       });
//       console.log(index);
//     });
//   },
// };

const MONTH_MAP = {
  1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5,
  7: 6, 8: 7, 9: 8, 10: 9, 11: 10, 12: 11,

  january: 0, february: 1, march: 2, april: 3,
  may: 4, june: 5, july: 6, august: 7,
  september: 8, october: 9, november: 10, december: 11,

  jan: 0, feb: 1, mar: 2, apr: 3,
  jun: 5, jul: 6, aug: 7, sep: 8, sept: 8,
  oct: 9, nov: 10, dec: 11,
};

function getMonthIndex(input) {
  if (input === null || input === undefined) return null;

  const key = typeof input === 'string'
    ? (isNaN(input.trim()) ? input.trim().toLowerCase() : Number(input))
    : input;

  return MONTH_MAP[key] ?? null;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("getprofit")
    .setDescription("Gets log of profit of the month")
    .addStringOption((option) =>
      option
        .setName("month")
        .setDescription("Provides report of specific month"),
    )
    .addNumberOption((option) =>
      option.setName("year").setDescription("The year requested"),
    )
    .setContexts(
      InteractionContextType.BotDM,
      InteractionContextType.Guild,
      InteractionContextType.PrivateChannel,
    ),
  async execute(interaction) {
    const date = new Date()
    const month = interaction.options.getString("month");
    if (month) {
      date.setMonth(getMonthIndex(month));
    }
    const year = interaction.options.getNumber("year");
    if (year) {
      date.setFullYear(year);
    }

    console.log(date);

    const groupedByWeek = await getMonthReport(date);
    if (Object.keys(groupedByWeek).length === 0) {
      return await interaction.reply({
        content: "No entries found!",
        flags: MessageFlags.Ephemeral
      })
    }

    let acc = "";
    for (const [idx, [week_start, week]] of Object.entries(groupedByWeek).entries()) {
      const start = week.at(0)?.date.split("-");
      const end = week.at(-1)?.date.split("-");
      let sum_usd = 0;
      let sum_rbx = 0
      let str = `\`${idx + 1}\` ${start[2]}/${start[1]} - ${end[2]}/${end[1]}\`\`\``
      str += week.map((day) => {
        const date = day.date.split("-");
        sum_usd += day.amount_usd;
        sum_rbx += day.amount_rbx;
        return `${day.day} ${date[2]}/${date[1]}: \$${day.amount_usd}, ${day.amount_rbx} RBX`;
      }).join("\n");
      str += `\n= \$${sum_usd.toFixed(2)}, ${sum_rbx} RBX so far\n\`\`\`\n`
      acc += str;
    }

    await interaction.reply({
      content: acc,
    });
  },
};
