# 🤖 Discord Activity Bot

Bot de Discord con sistema de actividad, ranking de miembros y asignación automática de roles.

## ✨ Funciones

- 📊 Tracking de mensajes por usuario
- 🏆 Ranking top 5 (o top 10) de miembros más activos
- 🎭 Asignación automática de rol al top activo
- ⏰ Reporte automático cada N días al canal configurado
- ⚙️ Setup interactivo fácil de configurar
- 🔧 Prefijo personalizable

## 📋 Comandos

| Comando | Descripción |
|---------|-------------|
| `.help` | Muestra todos los comandos |
| `.setup` | Configura el sistema paso a paso |
| `.prefix <nuevo>` | Cambia el prefijo |
| `.config` | Muestra la configuración actual |
| `.actividad` | Ranking de actividad actual |
| `.reporte` | Envía el reporte manualmente |
| `.mismsgs` | Muestra tu actividad personal |

## 🚀 Deploy en Railway

### 1. Crear el Bot en Discord

1. Ve a [discord.com/developers/applications](https://discord.com/developers/applications)
2. Crea una nueva aplicación
3. Ve a **Bot** → crea el bot
4. Activa los **Privileged Gateway Intents**:
   - ✅ Server Members Intent
   - ✅ Message Content Intent
   - ✅ Presence Intent
5. Copia el **Token** del bot

### 2. Subir a GitHub

1. Crea un repositorio nuevo en GitHub
2. Sube todos estos archivos al repositorio

### 3. Deploy en Railway

1. Ve a [railway.app](https://railway.app) y crea una cuenta
2. Crea un nuevo proyecto → **Deploy from GitHub repo**
3. Selecciona tu repositorio
4. Ve a **Variables** y agrega:
   ```
   DISCORD_TOKEN = tu_token_aqui
   ```
5. Railway detectará el `package.json` y lo iniciará automáticamente

### 4. Invitar el Bot al Servidor

Genera el link de invitación en el portal de Discord con estos permisos:
- Manage Roles
- Send Messages
- Read Messages/View Channels
- Read Message History
- Embed Links

O usa este link (cambia `TU_CLIENT_ID`):
```
https://discord.com/api/oauth2/authorize?client_id=TU_CLIENT_ID&permissions=268436480&scope=bot
```

## ⚙️ Primer uso

1. Invita el bot al servidor
2. Escribe `.setup` en cualquier canal (solo admins)
3. Sigue los pasos del setup interactivo
4. ¡Listo! El bot empezará a trackear actividad automáticamente

## 📁 Estructura de archivos

```
discord-bot/
├── index.js          # Archivo principal
├── package.json      # Dependencias
├── commands/
│   ├── help.js
│   ├── setup.js
│   ├── prefix.js
│   ├── actividad.js
│   ├── reporte.js
│   ├── mismsgs.js
│   └── config.js
└── data/             # Se crea automáticamente
    ├── config.json   # Configuración por servidor
    └── activity.json # Datos de actividad
```

> ⚠️ La carpeta `data/` se crea automáticamente. En Railway los datos persisten mientras el servicio esté activo. Para persistencia permanente considera añadir una base de datos como Railway PostgreSQL o MongoDB Atlas.
