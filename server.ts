import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
app.use(express.json({ limit: '100kb' }));

// Optional server-side chat translation route using GEMINI_API_KEY from server env
app.post('/api/translate', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'Translation requires GEMINI_API_KEY configured on the server.',
    });
    return;
  }

  const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 1000) : '';
  const targetLanguage =
    typeof req.body?.targetLanguage === 'string'
      ? req.body.targetLanguage.trim().slice(0, 40)
      : 'English';

  if (!text) {
    res.status(400).json({ error: 'Provide non-empty text to translate.' });
    return;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Translate the following chat message strictly into ${targetLanguage}. Return only the translated text with no quotes or explanation:\n\n${text}`,
    });
    const translatedText = response.text?.trim() || text;
    res.json({ translatedText });
  } catch (error) {
    console.error('Translation error:', error);
    res.status(502).json({ error: 'Translation request failed.' });
  }
});

async function start() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`TalkX server listening on http://localhost:${port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start TalkX server:', err);
  process.exit(1);
});
