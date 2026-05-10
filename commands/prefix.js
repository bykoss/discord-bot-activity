const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'prefix',
  description: 'Cambia el prefijo del bot.',
  async execute(message, args, client) {
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('❌ Solo los administradores pueden cambiar el prefijo.');
    }

    const guildId = message.guild.id;
    const newPrefix = args[0];

    if (!newPrefix) {
      const current = client.config[guildId]?.prefix || '.';
      return message.reply(`ℹ️ El prefijo actual es: \`${current}\``);
    }

    if (newPrefix.length > 5) {
      return message.reply('❌ El prefijo no puede tener más de 5 caracteres.');
    }

    if (!client.config[guildId]) client.config[guildId] = {};
    client.config[guildId].prefix = newPrefix;
    client.saveConfig();

    const embed = new EmbedBuilder()
      .setColor(0x808080)
      .setTitle('✅ Prefijo Actualizado')
      .setDescription(`El nuevo prefijo es: \`${newPrefix}\`\nEjemplo: \`${newPrefix}help\``)
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  },
};
