require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ChannelType,
  PermissionsBitField,
} = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

const WEBSITE_URL = 'https://swipecheat.mysellauth.com/';
const SUPPORT_ROLE_ID = '1472698008310251713';

// CATEGORY IDS
const CATEGORY_LINK_OR_ID = {
  purchase: '1472698017088930065',
  support:  '1472698018871640146',
  media:    '1472698020381589684',
  resell:   '1472698022369431696',
  claim:    '1472698025120895038',
};

function extractId(linkOrId) {
  if (!linkOrId) return null;
  const s = String(linkOrId).trim();
  const match = s.match(/(\d{15,25})$/);
  return match ? match[1] : null;
}

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('interactionCreate', async (interaction) => {
  try {

    // ======================
    // PANEL COMMAND
    // ======================
    if (interaction.isChatInputCommand() && interaction.commandName === 'panel') {

      const embed = new EmbedBuilder()
        .setColor('#c300ff')
        .setTitle('Swipe - Ticket Centre')
        .setURL("https://swipecheat.mysellauth.com/")
        .setDescription(
`Welcome To Swipe's Ticket System. We Are Looking forward to Helping You Quickly. Thanks to our personalised Ticket bot with the best auto systems, we will do it in a flash, leaving you with a smile on your face!

**📦 Payment Methods**

<:pp:1472721768006553763> PayPal   
<:crypto:1472721931290804415> Crypto  
<:Cashapp:1472750555511128087> CashApp
<:Zelle:1472750640676737116> Zelle
🎁 Giftcard (Rewardable)  
💳 Card (Stripe)

**📎 Extra**

https://swipecheat.mysellauth.com/ 
⭐ | <#1472698142892883989>`
        )
        .setImage(
          'https://images-ext-1.discordapp.net/external/nKLIc5-KrdCQG_KXTTsgEtqIZRxjjamQ8OtzJgngGlc/https/i.postimg.cc/hG1PRq2z/ticket.png?format=webp&quality=lossless'
        )
        .setFooter({ text: '© 2025 Copyright Swipe. All Rights Reserved.' });

      const menu = new StringSelectMenuBuilder()
        .setCustomId('ticket_select')
        .setPlaceholder('Select...')
        .addOptions([
          { label: 'Support', description: 'Support Ticket Option', value: 'support', emoji: '🛠️' },
          { label: 'Purchase', description: 'Purchase Ticket Option', value: 'purchase', emoji: '🛒' },
          { label: 'Resell', description: 'Resell Ticket Option', value: 'resell', emoji: '📦' },
          { label: 'Media', description: 'Media Ticket Option', value: 'media', emoji: '📷' },
          { label: 'Claim', description: 'Claim Ticket Option', value: 'claim', emoji: '🔑' },
        ]);

      const row = new ActionRowBuilder().addComponents(menu);

      await interaction.reply({
        embeds: [embed],
        components: [row],
      });

      return;
    }


    // ======================
    // CLOSE COMMAND
    // ======================
    if (interaction.isChatInputCommand() && interaction.commandName === 'close') {

      await interaction.deferReply({ ephemeral: true });

      const channel = interaction.channel;

      if (!channel.name.startsWith('ticket-')) {
        await interaction.editReply("❌ This is not a ticket channel.");
        return;
      }

      await interaction.editReply("🔒 Closing ticket in 2 seconds...");

      setTimeout(async () => {
        await channel.delete().catch(() => {});
      }, 2000);

      return;
    }


    // ======================
    // TICKET CREATION
    // ======================
    if (interaction.isStringSelectMenu() && interaction.customId === 'ticket_select') {

      const guild = interaction.guild;
      const user = interaction.user;

      const selected = interaction.values?.[0];
      const categoryId = extractId(CATEGORY_LINK_OR_ID[selected]);

      if (!categoryId) {
        await interaction.reply({
          content: `❌ Category ID not set.`,
          ephemeral: true,
        });
        return;
      }

      const category = guild.channels.cache.get(categoryId);

      if (!category) {
        await interaction.reply({
          content: `❌ Category not found.`,
          ephemeral: true,
        });
        return;
      }

      // Prevent duplicate tickets
      const existing = guild.channels.cache.find(
        c => c.type === ChannelType.GuildText && c.topic === `Ticket | ${selected} | ${user.id}`
      );

      if (existing) {
        await interaction.reply({
          content: `You already have an open ticket: ${existing}`,
          ephemeral: true,
        });
        return;
      }

      const channel = await guild.channels.create({
        name: `ticket-${user.username.toLowerCase()}`,
        type: ChannelType.GuildText,
        parent: category.id,
        topic: `Ticket | ${selected} | ${user.id}`,
        permissionOverwrites: [
          { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
          {
            id: user.id,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages,
              PermissionsBitField.Flags.ReadMessageHistory,
            ],
          },
          {
            id: SUPPORT_ROLE_ID,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages,
              PermissionsBitField.Flags.ReadMessageHistory,
            ],
          },
        ],
      });

      // Ping SUPPORT ROLE instead of user
      await channel.send({
        content: `<@&${SUPPORT_ROLE_ID}> New ticket created.\n\nUser: ${user}\nTicket Type: **${selected}**`,
        allowedMentions: {
          roles: [SUPPORT_ROLE_ID],
        },
      });

      await interaction.reply({
        content: `✅ Your ticket has been created: ${channel}`,
        ephemeral: true,
      });

      return;
    }

  } catch (err) {
    console.error(err);
  }
});

client.login(process.env.TOKEN);