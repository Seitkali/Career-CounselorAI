// Локальный сервер для разработки — запускает "Компас" у вас на компьютере
// с рабочими ИИ-функциями (чат + персональный отчёт), без GitHub и без Vercel.
//
// Запуск:
//   1) npm install
//   2) скопируйте .env.example в .env и вставьте туда свой ключ
//   3) npm start
//   4) откройте http://localhost:3000

require("dotenv").config();
const express = require("express");

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

const ALLOWED_MODEL = "claude-sonnet-5";
const MAX_TOKENS_CAP = 800;

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return res.status(500).json({
        error: "missing_api_key",
        message: "Не найден ANTHROPIC_API_KEY. Скопируйте .env.example в .env и впишите туда ваш ключ."
      });
    }
    const { messages, system, max_tokens } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "messages_required" });
    }
    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: ALLOWED_MODEL,
        max_tokens: Math.min(Number(max_tokens) || 700, MAX_TOKENS_CAP),
        system,
        messages
      })
    });
    const data = await anthropicRes.json();
    res.status(anthropicRes.status).json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "proxy_failed" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`\n  Компас запущен: http://localhost:${PORT}\n`));
