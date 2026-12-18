export default async function handler(req, res) {
  const TOKEN = "9240633119:AAFpoGxqSrYukhUmzrgsx9eFp4_CZ5RZXAA";
  const update = req.body;

  if (update.message && update.message.text === '/start') {
    const chatId = update.message.chat.id;
    await fetch(`https://api.telegram.org/bot${TOKEN}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        photo: "https://shifoo-minerr.vercel.app/shifo_welcome.png",
        caption: "Welcome to Shifo Miner Bot! ⛏️\nEarn TON coins for free and invite your friends to earn too. We are building a strong community together!",
        reply_markup: {
          inline_keyboard: [
            [{ text: "🚀 Open Shifo Miner", web_app: { url: "https://shifoo-minerr.vercel.app/" } }]
          ]
        }
      })
    });
  }
  res.status(200).send('OK');
}
