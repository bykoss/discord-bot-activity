const { Client, GatewayIntentBits, Collection, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const fs = require('fs');
const path = require('path');
const schedule = require('node-schedule');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences,
  ],
});

client.commands = new Collection();
client.config = loadConfig();
client.activityData = loadActivityData();

function loadConfig() {
  const configPath = path.join(__dirname, 'data', 'config.json');
  if (!fs.existsSync(configPath)) {
    const defaultConfig = {};
    fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
    fs.writeFileSync(configPath, JSON.stringify(defaultConfig, null, 2));
    return defaultConfig;
  }
  return JSON.parse(fs.readFileSync(configPath, 'utf8'));
}

function loadActivityData() {
  const dataPath = path.join(__dirname, 'data', 'activity.json');
  if (!fs.existsSync(dataPath)) {
    const defaultData = {};
    fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
    fs.writeFileSync(dataPath, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  return JSON.parse(fs.readFileSync(dataPath, 'utf8'));
}

client.saveConfig = function () {
  fs.writeFileSync(
    path.join(__dirname, 'data', 'config.json'),
    JSON.stringify(client.config, null, 2)
  );
};

client.saveActivity = function () {
  fs.writeFileSync(
    path.join(__dirname, 'data', 'activity.json'),
    JSON.stringify(client.activityData, null, 2)
  );
};

// Load commands
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith('.js'));
for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  client.commands.set(command.name, command);
}

// Track messages for activity
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!message.guild) return;

  const guildId = message.guild.id;
  const userId = message.author.id;
  const now = Date.now();

  // Init guild data
  if (!client.activityData[guildId]) client.activityData[guildId] = {};
  if (!client.activityData[guildId][userId]) {
    client.activityData[guildId][userId] = { messages: [] };
  }

  // Store message timestamp
  client.activityData[guildId][userId].messages.push(now);

  // Keep only last 30 days of data to avoid bloat
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  client.activityData[guildId][userId].messages = client.activityData[guildId][userId].messages.filter(
    ts => now - ts < thirtyDays
  );

  client.saveActivity();

  // Command handling
  const guildConfig = client.config[guildId];
  const prefix = guildConfig?.prefix || '.';

  if (!message.content.startsWith(prefix)) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const commandName = args.shift().toLowerCase();

  const command = client.commands.get(commandName);
  if (!command) return;

  try {
    await command.execute(message, args, client);
  } catch (error) {
    console.error(`Error executing command ${commandName}:`, error);
    await message.reply('❌ Hubo un error al ejecutar ese comando.').catch(() => {});
  }
});

// Scheduled activity reports
function scheduleActivityReports() {
  // Check every hour if any guild needs a report
  schedule.scheduleJob('0 * * * *', async () => {
    for (const [guildId, guildConfig] of Object.entries(client.config)) {
      if (!guildConfig.activityChannel || !guildConfig.activityInterval) continue;

      const now = Date.now();
      const lastReport = guildConfig.lastActivityReport || 0;
      const intervalMs = guildConfig.activityInterval * 24 * 60 * 60 * 1000;

      if (now - lastReport >= intervalMs) {
        try {
          const guild = await client.guilds.fetch(guildId).catch(() => null);
          if (!guild) continue;

          const channel = await guild.channels.fetch(guildConfig.activityChannel).catch(() => null);
          if (!channel) continue;

          await sendActivityReport(guild, channel, guildConfig, client);

          client.config[guildId].lastActivityReport = now;
          client.saveConfig();
        } catch (err) {
          console.error(`Error sending activity report for guild ${guildId}:`, err);
        }
      }
    }
  });
}

async function sendActivityReport(guild, channel, guildConfig, client) {
  const { EmbedBuilder } = require('discord.js');
  const guildId = guild.id;
  const intervalDays = guildConfig.activityInterval || 7;
  const intervalMs = intervalDays * 24 * 60 * 60 * 1000;
  const now = Date.now();

  const guildActivity = client.activityData[guildId] || {};

  // Count messages in interval
  const scores = [];
  for (const [userId, data] of Object.entries(guildActivity)) {
    const count = (data.messages || []).filter(ts => now - ts < intervalMs).length;
    if (count > 0) scores.push({ userId, count });
  }

  scores.sort((a, b) => b.count - a.count);
  const top5 = scores.slice(0, 5);

  if (top5.length === 0) {
    await channel.send('📊 No hay actividad registrada en este periodo.');
    return;
  }

  const medals = ['🥇', '🥈', '🥉', '4️⃣', '5️⃣'];
  const places = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto'];

  // Fetch members
  const memberPromises = top5.map(s => guild.members.fetch(s.userId).catch(() => null));
  const members = await Promise.all(memberPromises);

  const embed = new EmbedBuilder()
    .setColor(0x808080)
    .setAuthor({ name: guild.name, iconURL: guild.iconURL({ dynamic: true }) || undefined })
    .setTitle(`📊 Ranking de Actividad — Últimos ${intervalDays} días`)
    .setTimestamp()
    .setFooter({ text: 'Sistema de Actividad' });

  let description = '';
  const mentionList = [];

  for (let i = 0; i < top5.length; i++) {
    const { userId, count } = top5[i];
    const member = members[i];
    const name = member ? member.displayName : `Usuario (${userId})`;
    const mention = member ? `<@${userId}>` : name;
    mentionList.push(mention);
    description += `${medals[i]} **${places[i]} Lugar** — ${mention}\n┗ \`${count}\` mensajes\n\n`;
  }

  embed.setDescription(description);

  // Active role info
  if (guildConfig.activeRole) {
    const role = guild.roles.cache.get(guildConfig.activeRole);
    if (role) {
      embed.addFields({
        name: '🏆 Rol Asignado',
        value: `Los miembros activos recibirán el rol **${role.name}**\nSi continúan activos, podrán mantener y mejorar su posición.`,
        inline: false,
      });
    }
  }

  // Assign active role to top members
  if (guildConfig.activeRole) {
    const role = guild.roles.cache.get(guildConfig.activeRole);
    if (role) {
      for (const member of members) {
        if (member) {
          await member.roles.add(role).catch(() => {});
        }
      }
    }
  }

  // Thumbnail of #1
  if (members[0]) {
    embed.setThumbnail(members[0].user.displayAvatarURL({ dynamic: true, size: 256 }));
  }

  await channel.send({ embeds: [embed] });
}

// Make sendActivityReport accessible
client.sendActivityReport = sendActivityReport;

client.once('ready', () => {
  console.log(`✅ Bot conectado como ${client.user.tag}`);
  console.log(`📡 Servidores: ${client.guilds.cache.size}`);
  scheduleActivityReports();
});

client.on('error', (error) => {
  console.error('Discord client error:', error);
});

process.on('unhandledRejection', (error) => {
  console.error('Unhandled promise rejection:', error);
});

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('❌ DISCORD_TOKEN no está definido en las variables de entorno.');
  process.exit(1);
}

client.login(token);
