const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'mismsgs',
  description: 'Muestra cuántos mensajes has enviado en el periodo actual.',
  async execute(message, args, client) {
    const guildId = message.guild.id;
    const userId = message.author.id;
    const guildConfig = client.config[guildId] || {};
    const intervalDays = guildConfig.activityInterval || 7;
    const intervalMs = intervalDays * 24 * 60 * 60 * 1000;
    const now = Date.now();

    const userData = client.activityData[guildId]?.[userId];
    const count = userData
      ? (userData.messages || []).filter(ts => now - ts < intervalMs).length
      : 0;

    // Get rank
    const guildActivity = client.activityData[guildId] || {};
    const scores = [];
    for (const [uid, data] of Object.entries(guildActivity)) {
      const c = (data.messages || []).filter(ts => now - ts < intervalMs).length;
      if (c > 0) scores.push({ userId: uid, count: c });
    }
    scores.sort((a, b) => b.count - a.count);
    const rank = scores.findIndex(s => s.userId === userId) + 1;

    const embed = new EmbedBuilder()
      .setColor(0x808080)
      .setAuthor({
        name: message.author.username,
        iconURL: message.author.displayAvatarURL({ dynamic: true }),
      })
      .setTitle('📊 Tu Actividad')
      .addFields(
        { name: '💬 Mensajes', value: `\`${count}\``, inline: true },
        { name: '📍 Posición', value: rank > 0 ? `#${rank}` : 'Sin rank', inline: true },
        { name: '📅 Periodo', value: `${intervalDays} días`, inline: true },
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};
