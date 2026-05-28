/**
 * FazzGram - Basic Usage Example
 * Demonstrates the most common bot patterns
 */

const { FazzGram, Markup } = require('fazzgram');

const bot = new FazzGram('YOUR_BOT_TOKEN_HERE');

// ─── Middleware ────────────────────────────────────────────────────────────────
bot.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  console.log(`[${ctx.from?.username || 'unknown'}] Update processed in ${Date.now() - start}ms`);
});

// ─── Commands ──────────────────────────────────────────────────────────────────
bot.command('start', async (ctx) => {
  await ctx.replyHTML(
    `👋 Hello <b>${ctx.from.first_name}</b>!\n\n` +
    `Welcome to FazzGram demo bot.\n\n` +
    `Try these commands:\n` +
    `/help - Show help\n` +
    `/keyboard - Show inline keyboard\n` +
    `/photo - Send a photo\n` +
    `/poll - Send a poll`
  );
});

bot.command('help', (ctx) => {
  ctx.reply('📖 FazzGram Bot — powered by Bot API 10.0');
});

// ─── Inline Keyboard ────────────────────────────────────────────────────────────
bot.command('keyboard', (ctx) => {
  ctx.reply('Choose an option:', {
    reply_markup: Markup.inlineKeyboard([
      [Markup.button.callback('✅ Option A', 'option_a'), Markup.button.callback('❌ Option B', 'option_b')],
      [Markup.button.url('🌐 Visit Website', 'https://t.me')],
    ]),
  });
});

bot.action('option_a', (ctx) => {
  ctx.answerCallbackQuery('You chose A!');
  ctx.editMessageText('You selected ✅ Option A');
});

bot.action('option_b', (ctx) => {
  ctx.alert('You chose B! This is an alert.');
});

// ─── Sending media ─────────────────────────────────────────────────────────────
bot.command('photo', async (ctx) => {
  await ctx.replyWithPhoto('https://picsum.photos/600/400', {
    caption: '🖼️ A random photo from Picsum',
    parse_mode: 'HTML',
  });
});

// ─── Poll ──────────────────────────────────────────────────────────────────────
bot.command('poll', (ctx) => {
  ctx.replyWithPoll('What is your favorite language?', [
    { text: 'JavaScript' },
    { text: 'Python' },
    { text: 'Go' },
    { text: 'Rust' },
  ]);
});

// ─── Reply keyboard ────────────────────────────────────────────────────────────
bot.command('menu', (ctx) => {
  ctx.reply('Select from the menu:', {
    reply_markup: Markup.keyboard([
      ['🗺️ Location', '📞 Contact'],
      ['❌ Close Menu'],
    ], { resize: true, oneTime: false }),
  });
});

bot.hears('❌ Close Menu', (ctx) => {
  ctx.reply('Menu closed.', {
    reply_markup: Markup.removeKeyboard(),
  });
});

// ─── Text pattern matching ─────────────────────────────────────────────────────
bot.hears(/hello/i, (ctx) => {
  ctx.reply(`Hi there, ${ctx.from.first_name}! 👋`);
});

// ─── Update type handlers ──────────────────────────────────────────────────────
bot.on('message', (ctx) => {
  if (!ctx.text) return; // skip non-text
  if (ctx.text.startsWith('/')) return; // skip commands (already handled)
  ctx.reply(`You said: "${ctx.text}"`);
});

bot.on('callback_query', (ctx) => {
  // Fallback for unhandled callback queries
  if (!ctx.match) ctx.answerCallbackQuery();
});

bot.on('chat_member', (ctx) => {
  console.log('Chat member update:', ctx.update.chat_member);
});

bot.on('poll_answer', (ctx) => {
  console.log('Poll answer received:', ctx.update.poll_answer);
});

// ─── Error handler ─────────────────────────────────────────────────────────────
bot.catch((err, ctx) => {
  console.error('Bot error:', err.message);
  ctx?.reply?.('❌ Something went wrong. Please try again.').catch(() => {});
});

// ─── Launch ────────────────────────────────────────────────────────────────────
bot.launch();
// Or with webhook:
// bot.launch({
//   webhook: {
//     url: 'https://yourdomain.com',
//     port: 3000,
//     secretToken: 'your-secret',
//   }
// });
