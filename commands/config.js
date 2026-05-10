const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'config',
  description: 'Muestra la configuración actual del bot.',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('❌ Solo los administradores pueden ver la configuración.');
    }

    const guildId = message.guild.id;
    const cfg = client.config[guildId] || {};

    const activityChannel = cfg.activityChannel
      ? `<#${cfg.activityChannel}>`
      : '❌ No configurado';

    const activeRole = cfg.activeRole
      ? (message.guild.roles.cache.get(cfg.activeRole)?.name || '❌ Rol no encontrado')
      : '❌ No configurado';

    const startRole = cfg.rangeStartRole
      ? (message.guild.roles.cache.get(cfg.rangeStartRole)?.name || '❌ No encontrado')
      : '❌ No configurado';

    const endRole = cfg.rangeEndRole
      ? (message.guild.roles.cache.get(cfg.rangeEndRole)?.name || '❌ No encontrado')
      : '❌ No configurado';

    const lastReport = cfg.lastActivityReport
      ? `<t:${Math.floor(cfg.lastActivityReport / 1000)}:R>`
      : 'Nunca';

    const embed = new EmbedBuilder()
      .setColor(0x808080)
      .setTitle('⚙️ Configuración Actual')
      .setAuthor({
        name: message.guild.name,
        iconURL: message.guild.iconURL({ dynamic: true }) || undefined,
      })
      .addFields(
        { name: '🔧 Prefijo', value: `\`${cfg.prefix || '.'}\``, inline: true },
        { name: '📢 Canal de Reportes', value: activityChannel, inline: true },
        { name: '⏱️ Intervalo', value: cfg.activityInterval ? `${cfg.activityInterval} días` : '❌ No configurado', inline: true },
        { name: '🏆 Rol Activo', value: activeRole, inline: true },
        { name: '📊 Rango Inicio', value: startRole, inline: true },
        { name: '📊 Rango Fin', value: endRole, inline: true },
        { name: '🕐 Último Reporte', value: lastReport, inline: false },
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};
