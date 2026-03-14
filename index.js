const { Client, GatewayIntentBits, EmbedBuilder, AuditLogEvent } = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers
  ]
});

const LOG_CHANNEL = "1464979955195580539";

let cooldown = new Map();

client.once("ready", () => {
  console.log("Bot Ready");
});

client.on("guildMemberUpdate", async (oldMember, newMember) => {

  const added = newMember.roles.cache.filter(r => !oldMember.roles.cache.has(r.id));
  const removed = oldMember.roles.cache.filter(r => !newMember.roles.cache.has(r.id));

  if (!added.size && !removed.size) return;

  const role = added.first() || removed.first();
  const action = added.size ? "add" : "remove";

  const key = `${newMember.id}-${role.id}-${action}`;

  if (cooldown.has(key)) return;
  cooldown.set(key, true);

  setTimeout(() => {
    cooldown.delete(key);
  }, 5000);

  const channel = newMember.guild.channels.cache.get(LOG_CHANNEL);
  if (!channel) return;

  let executor = "غير معروف";

  try {
    const logs = await newMember.guild.fetchAuditLogs({
      type: AuditLogEvent.MemberRoleUpdate,
      limit: 5
    });

    const entry = logs.entries.find(e =>
      e.target.id === newMember.id &&
      Date.now() - e.createdTimestamp < 5000
    );

    if (entry) executor = `<@${entry.executor.id}>`;

  } catch {}

  const embed = new EmbedBuilder()
  .setThumbnail(newMember.user.displayAvatarURL({ dynamic: true }))
  .setTimestamp();

  if (action === "add") {

    embed
    .setColor("Green")
    .setTitle("✅ تم إعطاء رتبة لعضو")
    .addFields(
      { name: "👤 العضو", value: `<@${newMember.id}>` },
      { name: "🎭 الرتبة", value: `<@&${role.id}>` },
      { name: "🛡️ تمت الإضافة بواسطة", value: executor }
    );

  } else {

    embed
    .setColor("Red")
    .setTitle("❌ تم إزالة رتبة من عضو")
    .addFields(
      { name: "👤 العضو", value: `<@${newMember.id}>` },
      { name: "🎭 الرتبة", value: `<@&${role.id}>` },
      { name: "🛡️ تمت الإزالة بواسطة", value: executor }
    );

  }

  channel.send({ embeds: [embed] });

});

client.login("MTQ4MjE1Njg1NjYwNzY0MTgwNQ.GtDrAy.HKyyfs3ngVDHSNrffiEmyK6LfaNJq10B_q13g8");