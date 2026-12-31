export default async function handler(req, res) {
  const TOKEN = process.env.BOT_TOKEN || "9240633119:9240633119:AAEe3ptK1Sy_OH6BDq_0os4_Q95k6-xUacM";
  const update = req.body;
  const text = update && update.message && update.message.text;

  if (text && text.startsWith('/start')) {
    const chatId = update.message.chat.id;
    const param = text.split(' ')[1] || '';
    const ref = param.startsWith('ref_') ? param.slice(4) : '';
    const appUrl = "https://shifominerr.vercel.app/" + (ref ? "?ref=" + encodeURIComponent(ref) : "");
    const r = await fetch(`https://api.telegram.org/bot${TOKEN}/sendPhoto`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        photo: "https://shifominerr.vercel.app/IMG_20261219_235441_865.jpg",
        caption: "Welcome to Shifo Miner Bot! ⛏️\nEarn TON coins for free and invite your friends to earn too. We are building a strong community together!",
        reply_markup: {
          inline_keyboard: [
            [{ text: "🚀 Open Shifo Miner", web_app: { url: appUrl } }]
          ]
        }
      })
    });console.log(await r.text());
  }
  res.status(200).send('OK');
}
