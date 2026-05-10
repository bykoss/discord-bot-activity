const { EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
  name: 'setup',
  description: 'Configura el sistema de actividad del bot.',
  async execute(message, args, client) {
    // Only admins can setup
    if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
      return message.reply('❌ Solo los administradores pueden usar este comando.');
    }

    const guildId = message.guild.id;
    if (!client.config[guildId]) client.config[guildId] = {};

    const prefix = client.config[guildId]?.prefix || '.';

    const embed = new EmbedBuilder()
      .setColor(0x808080)
      .setTitle('⚙️ Setup — Sistema de Actividad')
      .setDescription([
        'Bienvenido al setup. Responde cada pregunta en este canal.',
        '',
        '**Paso 1/4** — ¿En qué canal quieres que se envíen los reportes de actividad?',
        'Menciona el canal con `#canal` o escribe su ID.',
      ].join('\n'))
      .setFooter({ text: 'Escribe "cancelar" para salir del setup en cualquier momento.' });

    await message.reply({ embeds: [embed] });

    const filter = m => m.author.id === message.author.id && m.channel.id === message.channel.id;
    const collector = message.channel.createMessageCollector({ filter, time: 120000 });

    let step = 1;
    const setupData = {};

    collector.on('collect', async (msg) => {
      if (msg.content.toLowerCase() === 'cancelar') {
        collector.stop('cancelled');
        return msg.reply('❌ Setup cancelado.');
      }

      if (step === 1) {
        // Activity channel
        const channelMention = msg.mentions.channels.first();
        const channelId = channelMention ? channelMention.id : msg.content.trim();
        const channel = message.guild.channels.cache.get(channelId);

        if (!channel || !channel.isTextBased()) {
          return msg.reply('❌ Canal no encontrado. Menciona un canal de texto válido.');
        }

        setupData.activityChannel = channel.id;
        step = 2;

        const e = new EmbedBuilder()
          .setColor(0x808080)
          .setTitle('⚙️ Setup — Sistema de Actividad')
          .setDescription([
            `✅ Canal configurado: <#${channel.id}>`,
            '',
            '**Paso 2/4** — ¿Cada cuántos días quieres que se envíe el reporte automático?',
            'Escribe un número (ejemplo: `7` para semanal, `3` para cada 3 días).',
          ].join('\n'));

        await msg.reply({ embeds: [e] });

      } else if (step === 2) {
        // Interval
        const days = parseInt(msg.content.trim());
        if (isNaN(days) || days < 1 || days > 30) {
          return msg.reply('❌ Escribe un número válido entre 1 y 30.');
        }

        setupData.activityInterval = days;
        step = 3;

        const e = new EmbedBuilder()
          .setColor(0x808080)
          .setTitle('⚙️ Setup — Sistema de Actividad')
          .setDescription([
            `✅ Intervalo configurado: cada **${days} días**`,
            '',
            '**Paso 3/4** — ¿Cuál es el rol que se asignará a los miembros más activos?',
            'Menciona el rol con `@rol` o escribe su ID.',
          ].join('\n'));

        await msg.reply({ embeds: [e] });

      } else if (step === 3) {
        // Active role
        const roleMention = msg.mentions.roles.first();
        const roleId = roleMention ? roleMention.id : msg.content.trim();
        const role = message.guild.roles.cache.get(roleId);

        if (!role) {
          return msg.reply('❌ Rol no encontrado. Menciona un rol válido.');
        }

        setupData.activeRole = role.id;
        step = 4;

        const roles = message.guild.roles.cache
          .filter(r => !r.managed && r.name !== '@everyone')
          .sort((a, b) => b.position - a.position)
          .first(15);

        const roleList = roles.map(r => `\`${r.id}\` — ${r.name}`).join('\n');

        const e = new EmbedBuilder()
          .setColor(0x808080)
          .setTitle('⚙️ Setup — Sistema de Actividad')
          .setDescription([
            `✅ Rol de activo: **${role.name}**`,
            '',
            '**Paso 4/4** — ¿Cuál es el rango de roles de actividad?',
            'Escribe el ID del **primer rol** (el más bajo del rango).',
            '',
            '**Roles disponibles:**',
            roleList,
          ].join('\n'));

        await msg.reply({ embeds: [e] });

      } else if (step === 4) {
        // First role of range
        const roleMention = msg.mentions.roles.first();
        const roleId = roleMention ? roleMention.id : msg.content.trim();
        const role = message.guild.roles.cache.get(roleId);

        if (!role) {
          return msg.reply('❌ Rol no encontrado.');
        }

        setupData.rangeStartRole = role.id;
        step = 5;

        const e = new EmbedBuilder()
          .setColor(0x808080)
          .setTitle('⚙️ Setup — Sistema de Actividad')
          .setDescription([
            `✅ Rol inicial del rango: **${role.name}**`,
            '',
            '**Último paso** — ¿Cuál es el **último rol** del rango (el más alto)?',
            'Menciona el rol con `@rol` o escribe su ID.',
          ].join('\n'));

        await msg.reply({ embeds: [e] });

      } else if (step === 5) {
        // Last role of range
        const roleMention = msg.mentions.roles.first();
        const roleId = roleMention ? roleMention.id : msg.content.trim();
        const role = message.guild.roles.cache.get(roleId);

        if (!role) {
          return msg.reply('❌ Rol no encontrado.');
        }

        setupData.rangeEndRole = role.id;

        // Save all config
        Object.assign(client.config[guildId], setupData);
        client.saveConfig();

        collector.stop('done');

        const startRole = message.guild.roles.cache.get(setupData.rangeStartRole);
        const endRole = message.guild.roles.cache.get(setupData.rangeEndRole);
        const activeRole = message.guild.roles.cache.get(setupData.activeRole);

        const e = new EmbedBuilder()
          .setColor(0x57F287)
          .setTitle('✅ Setup Completado')
          .setDescription('El sistema de actividad ha sido configurado correctamente.')
          .addFields(
            { name: '📢 Canal de Reportes', value: `<#${setupData.activityChannel}>`, inline: true },
            { name: '⏱️ Intervalo', value: `Cada ${setupData.activityInterval} días`, inline: true },
            { name: '🏆 Rol Activo', value: activeRole ? `@${activeRole.name}` : 'No encontrado', inline: true },
            { name: '📊 Rango de Roles', value: `De **${startRole?.name || '?'}** hasta **${endRole?.name || '?'}**`, inline: false },
          )
          .setTimestamp();

        await msg.reply({ embeds: [e] });
      }
    });

    collector.on('end', (collected, reason) => {
      if (reason === 'time') {
        message.channel.send('⏰ Setup cancelado por tiempo de inactividad.').catch(() => {});
      }
    });
  },
};
