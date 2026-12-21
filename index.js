
const { Client, GatewayIntentBits } = require('discord.js');
const {
  joinVoiceChannel,
  VoiceConnectionStatus,
  entersState
} = require('@discordjs/voice');

require('dotenv').config();

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates
  ]
});

const GUILD_ID = '1504674561805783221';
const CHANNEL_ID = '1504719088470196304';

async function joinChannel() {
  const guild = await client.guilds.fetch(GUILD_ID);

  const channel = await guild.channels.fetch(CHANNEL_ID);

  if (!channel || !channel.isVoiceBased()) {
    throw new Error('Voice channel not found');
  }

  const connection = joinVoiceChannel({
    channelId: CHANNEL_ID,
    guildId: GUILD_ID,
    adapterCreator: guild.voiceAdapterCreator,
    selfDeaf: false
  });

  connection.on(VoiceConnectionStatus.Disconnected, async () => {
    try {
      await entersState(
        connection,
        VoiceConnectionStatus.Connecting,
        10_000
      );
    } catch {
      connection.destroy();
      setTimeout(joinChannel, 5000);
    }
  });

  console.log('Connected to voice channel');
}

client.once('ready', async () => {
  console.log(`Logged in as ${client.user.tag}`);

  try {
    await joinChannel();
  } catch (error) {
    console.error(error);
  }
});

client.login(process.env.DISCORD_TOKEN);
