/**
 * FazzGram - Advanced Usage Example
 * Payments, Inline Mode, Business, Stickers, Stories
 */

const { FazzGram, Markup } = require('fazzgram');

const bot = new FazzGram('YOUR_BOT_TOKEN_HERE');

// ════════════════════════════════════════════
//  PAYMENTS
// ════════════════════════════════════════════

bot.command('buy', async (ctx) => {
  await bot.api.sendInvoice({
    chat_id: ctx.chatId,
    title: '⭐ Premium Access',
    description: 'Unlock all premium features for 30 days.',
    payload: 'premium_30days',
    currency: 'XTR', // Telegram Stars
    prices: [{ label: 'Premium 30 days', amount: 100 }],
    reply_markup: Markup.inlineKeyboard([
      [Markup.button.pay('💳 Pay 100 Stars')],
    ]),
  });
});

bot.on('pre_checkout_query', async (ctx) => {
  await bot.api.answerPreCheckoutQuery({
    pre_checkout_query_id: ctx.preCheckoutQuery.id,
    ok: true,
  });
});

bot.on('shipping_query', async (ctx) => {
  await bot.api.answerShippingQuery({
    shipping_query_id: ctx.shippingQuery.id,
    ok: true,
    shipping_options: [
      {
        id: 'standard',
        title: 'Standard Shipping',
        prices: [{ label: 'Shipping', amount: 500 }],
      },
    ],
  });
});

// ════════════════════════════════════════════
//  INLINE MODE
// ════════════════════════════════════════════

bot.on('inline_query', async (ctx) => {
  const query = ctx.inlineQuery.query;

  await ctx.answerInlineQuery([
    {
      type: 'article',
      id: '1',
      title: `Echo: ${query || '(empty)'}`,
      description: 'Send this message',
      input_message_content: {
        message_text: query || 'Hello from inline!',
      },
    },
    {
      type: 'article',
      id: '2',
      title: '📖 FazzGram Bot',
      description: 'About this bot',
      input_message_content: {
        message_text: '🤖 Built with <b>FazzGram</b> — Telegram Bot API 10.0',
        parse_mode: 'HTML',
      },
    },
  ], { cache_time: 10 });
});

// ════════════════════════════════════════════
//  BUSINESS ACCOUNT
// ════════════════════════════════════════════

bot.on('business_message', async (ctx) => {
  console.log('Business message from:', ctx.from?.username);
  await ctx.typing();
  await ctx.reply('Thanks for your message! We will respond soon.');
});

bot.on('business_connection', (ctx) => {
  const conn = ctx.businessConnection;
  console.log(`Business connection ${conn.is_enabled ? 'enabled' : 'disabled'} for user ${conn.user_chat_id}`);
});

// ════════════════════════════════════════════
//  CHAT MANAGEMENT
// ════════════════════════════════════════════

bot.command('ban', async (ctx) => {
  const reply = ctx.message?.reply_to_message;
  if (!reply) return ctx.reply('Reply to a user\'s message to ban them.');

  await bot.api.banChatMember({
    chat_id: ctx.chatId,
    user_id: reply.from.id,
  });
  ctx.reply(`✅ User ${reply.from.first_name} has been banned.`);
});

bot.command('unban', async (ctx) => {
  const reply = ctx.message?.reply_to_message;
  if (!reply) return ctx.reply('Reply to a user\'s message to unban them.');

  await bot.api.unbanChatMember({
    chat_id: ctx.chatId,
    user_id: reply.from.id,
    only_if_banned: true,
  });
  ctx.reply(`✅ User ${reply.from.first_name} has been unbanned.`);
});

bot.command('pin', async (ctx) => {
  const reply = ctx.message?.reply_to_message;
  if (!reply) return ctx.reply('Reply to a message to pin it.');

  await bot.api.pinChatMessage({
    chat_id: ctx.chatId,
    message_id: reply.message_id,
  });
  ctx.reply('📌 Message pinned!');
});

// ════════════════════════════════════════════
//  FORUM TOPICS
// ════════════════════════════════════════════

bot.command('newtopic', async (ctx) => {
  const name = ctx.text.split(' ').slice(1).join(' ') || 'New Topic';
  const topic = await bot.api.createForumTopic({
    chat_id: ctx.chatId,
    name,
  });
  ctx.reply(`✅ Topic created: <b>${topic.name}</b>`, { parse_mode: 'HTML' });
});

// ════════════════════════════════════════════
//  STICKERS
// ════════════════════════════════════════════

bot.command('sticker', async (ctx) => {
  const reply = ctx.message?.reply_to_message;
  if (reply?.sticker) {
    const set = await bot.api.getStickerSet({ name: reply.sticker.set_name });
    ctx.reply(`📦 Sticker set: <b>${set.title}</b> (${set.stickers.length} stickers)`, {
      parse_mode: 'HTML',
    });
  } else {
    ctx.reply('Reply to a sticker to get sticker set info.');
  }
});

// ════════════════════════════════════════════
//  GIFTS
// ════════════════════════════════════════════

bot.command('gifts', async (ctx) => {
  const gifts = await bot.api.getAvailableGifts();
  const list = gifts.gifts.map(g => `• ${g.sticker.emoji} — ${g.star_count} ⭐`).join('\n');
  ctx.replyHTML(`🎁 <b>Available Gifts:</b>\n${list}`);
});

// ════════════════════════════════════════════
//  CHAT JOIN REQUESTS
// ════════════════════════════════════════════

bot.on('chat_join_request', async (ctx) => {
  const req = ctx.chatJoinRequest;
  console.log(`Join request from @${req.from.username} in chat ${req.chat.id}`);

  // Auto approve
  await ctx.approveChatJoinRequest();
  await bot.api.sendMessage({
    chat_id: req.from.id,
    text: `✅ Your request to join <b>${req.chat.title}</b> has been approved!`,
    parse_mode: 'HTML',
  });
});

// ════════════════════════════════════════════
//  POLLS
// ════════════════════════════════════════════

bot.command('quiz', async (ctx) => {
  await bot.api.sendPoll({
    chat_id: ctx.chatId,
    question: '🧠 Which method gets bot info?',
    options: [
      { text: 'getMe' },
      { text: 'getBotInfo' },
      { text: 'botInfo' },
      { text: 'fetchBot' },
    ],
    type: 'quiz',
    correct_option_ids: [0],
    explanation: 'getMe() returns basic info about the bot!',
    is_anonymous: false,
  });
});

bot.on('poll_answer', (ctx) => {
  const answer = ctx.update.poll_answer;
  console.log(`User ${answer.user?.first_name} answered poll with option(s): ${answer.option_ids}`);
});

// ════════════════════════════════════════════
//  DICE
// ════════════════════════════════════════════

bot.command('dice', async (ctx) => {
  const emojis = ['🎲', '🎯', '🏀', '⚽', '🎰', '🎳'];
  const emoji = emojis[Math.floor(Math.random() * emojis.length)];
  const result = await bot.api.sendDice({ chat_id: ctx.chatId, emoji });
  ctx.reply(`You rolled a ${result.dice.value}!`);
});

// ════════════════════════════════════════════
//  LAUNCH
// ════════════════════════════════════════════

bot.catch((err, ctx) => {
  console.error('[FazzGram Error]', err.message);
});

bot.launch();
