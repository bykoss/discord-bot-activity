const { PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'reporte',
  description: 'Envía el reporte de actividad ahora al canal configurado.',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('❌ Solo los administradores pueden enviar el reporte manualmente.');
    }

    const guildId = message.guild.id;
    const guildConfig = client.config[guildId];

    if (!guildConfig?.activityChannel) {
      return message.reply('❌ No hay un canal de reportes configurado. Usa `.setup` primero.');
    }

    const channel = message.guild.channels.cache.get(guildConfig.activityChannel);
    if (!channel) {
      return message.reply('❌ El canal configurado no existe o no se puede acceder.');
    }

    await message.reply(`📤 Enviando reporte al canal <#${channel.id}>...`);

    try {
      await client.sendActivityReport(message.guild, channel, guildConfig, client);
      client.config[guildId].lastActivityReport = Date.now();
      client.saveConfig();
    } catch (err) {
      console.error('Error sending manual report:', err);
      await message.reply('❌ Ocurrió un error al enviar el reporte.').catch(() => {});
    }
  },
};
