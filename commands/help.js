const { EmbedBuilder } = require('discord.js');

module.exports = {
  name: 'help',
  description: 'Muestra todos los comandos disponibles.',
  async execute(message, args, client) {
    const guildId = message.guild.id;
    const prefix = client.config[guildId]?.prefix || '.';

    const embed = new EmbedBuilder()
      .setColor(0x808080)
      .setAuthor({
        name: message.guild.name,
        iconURL: message.guild.iconURL({ dynamic: true }) || undefined,
      })
      .setTitle('📋 Comandos del Bot')
      .setDescription(`Prefix actual: \`${prefix}\`\n\nAquí están todos los comandos disponibles:`)
      .addFields(
        {
          name: '⚙️ Configuración',
          value: [
            `\`${prefix}setup\` — Configura el sistema de actividad paso a paso`,
            `\`${prefix}prefix <nuevo>\` — Cambia el prefijo del bot`,
            `\`${prefix}config\` — Muestra la configuración actual`,
          ].join('\n'),
          inline: false,
        },
        {
          name: '📊 Actividad',
          value: [
            `\`${prefix}actividad\` — Muestra el ranking de actividad actual`,
            `\`${prefix}reporte\` — Envía el reporte de actividad ahora al canal configurado`,
            `\`${prefix}mismsgs\` — Muestra cuántos mensajes has enviado en el periodo`,
          ].join('\n'),
          inline: false,
        },
        {
          name: '❓ Info',
          value: [
            `\`${prefix}help\` — Muestra este mensaje`,
          ].join('\n'),
          inline: false,
        }
      )
      .addFields({
        name: '📌 Notas',
        value: [
          '• El sistema de actividad registra mensajes automáticamente.',
          '• El reporte se envía automáticamente cada N días configurados.',
          '• El rol de activo se asigna al top 5 automáticamente.',
          '• Usa `' + prefix + 'setup` para configurar todo por primera vez.',
        ].join('\n'),
        inline: false,
      })
      .setTimestamp()
      .setFooter({ text: 'Sistema de Actividad' });

    await message.reply({ embeds: [embed] });
  },
};
