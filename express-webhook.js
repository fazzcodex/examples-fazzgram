/**
 * FazzGram - Express Webhook Integration Example
 * Use this when you already have an Express server
 */

const express = require('express');
const { FazzGram, Markup } = require('fazzgram');

const bot = new FazzGram('YOUR_BOT_TOKEN_HERE');
const app = express();

app.use(express.json());

// ─── Register handlers ─────────────────────────────────────────────────────────
bot.command('start', (ctx) => ctx.reply('👋 Hello from webhook mode!'));
bot.command('ping', (ctx) => ctx.reply('🏓 Pong!'));

// ─── Mount webhook middleware ──────────────────────────────────────────────────
app.post('/webhook', bot.webhookMiddleware({ secretToken: 'my-secret' }));

app.get('/', (req, res) => res.send('FazzGram bot server is running!'));

// ─── Start Express server ──────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);

  // Register the webhook URL with Telegram
  await bot.api.setWebhook({
    url: `https://yourdomain.com/webhook`,
    secret_token: 'my-secret',
  });

  const me = await bot.api.getMe();
  console.log(`Bot @${me.username} is ready in webhook mode`);
});
