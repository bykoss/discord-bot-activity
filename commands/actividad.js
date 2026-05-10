const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'actividad',
  description: 'Muestra el ranking de actividad actual.',
  async execute(message, args, client) {
    const guildId = message.guild.id;
    const guildConfig = client.config[guildId] || {};
    const intervalDays = guildConfig.activityInterval || 7;
    const intervalMs = intervalDays * 24 * 60 * 60 * 1000;
    const now = Date.now();

    const guildActivity = client.activityData[guildId] || {};

    const scores = [];
    for (const [userId, data] of Object.entries(guildActivity)) {
      const count = (data.messages || []).filter(ts => now - ts < intervalMs).length;
      if (count > 0) scores.push({ userId, count });
    }

    scores.sort((a, b) => b.count - a.count);
    const top10 = scores.slice(0, 10);

    if (top10.length === 0) {
      return message.reply('📊 No hay actividad registrada en este periodo aún.');
    }

    const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];

    // Fetch members
    const memberPromises = top10.map(s => message.guild.members.fetch(s.userId).catch(() => null));
    const members = await Promise.all(memberPromises);

    let description = '';
    for (let i = 0; i < top10.length; i++) {
      const { userId, count } = top10[i];
      const member = members[i];
      const mention = member ? `<@${userId}>` : `Usuario (${userId})`;
      description += `${medals[i]} ${mention} — \`${count} msgs\`\n`;
    }

    const embed = new EmbedBuilder()
      .setColor(0x808080)
      .setAuthor({
        name: message.guild.name,
        iconURL: message.guild.iconURL({ dynamic: true }) || undefined,
      })
      .setTitle(`📊 Ranking de Actividad — Últimos ${intervalDays} días`)
      .setDescription(description)
      .setThumbnail(members[0]?.user.displayAvatarURL({ dynamic: true, size: 256 }) || null)
      .setTimestamp()
      .setFooter({ text: `Total de miembros activos: ${scores.length}` });

    // User's own rank
    const myRank = scores.findIndex(s => s.userId === message.author.id);
    if (myRank !== -1) {
      embed.addFields({
        name: '📍 Tu posición',
        value: `Estás en el puesto **#${myRank + 1}** con \`${scores[myRank].count}\` mensajes.`,
        inline: false,
      });
    }

    await message.reply({ embeds: [embed] });
  },
};
