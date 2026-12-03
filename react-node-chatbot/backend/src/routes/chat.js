import express from 'express';
import multer from 'multer';
import OpenAI from 'openai';
import rateLimit from 'express-rate-limit';
import Conversation from '../models/Conversation.js';
import Message from '../models/Message.js';

const router = express.Router();

const openai = new OpenAI(); // assumes OPENAI_API_KEY in env

const upload = multer({
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20, // 20 requests per minute
});

const generateTitleInBackground = async (conversationId, firstMessage) => {
  try {
     const titleRes = await openai.chat.completions.create({
       model: 'gpt-4o-mini',
       messages: [{ role: 'user', content: `Generate a short title (6 words max) for a conversation starting with this message. Output ONLY the title text, nothing else, no quotes.\n\nMessage: ${firstMessage}` }]
     });
     const title = titleRes.choices[0].message.content.trim();
     await Conversation.findByIdAndUpdate(conversationId, { title });
  } catch (err) {
     console.error("Title generation failed", err);
  }
};

// GET /history
router.get('/history', async (req, res) => {
  try {
    const history = await Conversation.find().sort({ updatedAt: -1 }).select('_id title updatedAt');
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// GET /history/:id
router.get('/history/:id', async (req, res) => {
  try {
    const messages = await Message.find({ conversationId: req.params.id }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch messages' });
  }
});

// PATCH /conversations/:id
router.patch('/conversations/:id', async (req, res) => {
  try {
    const { title } = req.body;
    const conversation = await Conversation.findByIdAndUpdate(req.params.id, { title }, { new: true });
    res.json(conversation);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update title' });
  }
});

// POST /chat
router.post('/chat', chatLimiter, upload.single('image'), async (req, res) => {
  try {
    const { message, model } = req.body;
    let { conversationId } = req.body;

    if (!message || !model) {
      return res.status(400).json({ error: 'Message and model are required.' });
    }

    if (!conversationId || conversationId === 'null' || conversationId === 'undefined') {
      const conv = new Conversation({ title: 'New Conversation' });
      await conv.save();
      conversationId = conv._id.toString();
    }

    const hasImage = !!req.file;

    const userMessage = new Message({
      conversationId,
      role: 'user',
      content: message,
      hasImage,
    });
    await userMessage.save();

    const previousMessages = await Message.find({ conversationId }).sort({ createdAt: 1 });
    
    // Create openAI messages
    const aiMessages = previousMessages.map(msg => {
      return { role: msg.role, content: msg.content };
    });

    if (hasImage) {
      const base64Image = req.file.buffer.toString('base64');
      const mimeType = req.file.mimetype;
      aiMessages[aiMessages.length - 1] = {
        role: 'user',
        content: [
          { type: 'text', text: message },
          { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64Image}` } }
        ]
      };
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    res.write(`data: ${JSON.stringify({ conversationId })}\n\n`);

    const stream = await openai.chat.completions.create({
      model: model,
      messages: aiMessages,
      stream: true,
    });

    let assistantContent = '';
    for await (const chunk of stream) {
      const contentChunk = chunk.choices[0]?.delta?.content || '';
      assistantContent += contentChunk;
      if (contentChunk) {
        res.write(`data: ${JSON.stringify({ chunk: contentChunk })}\n\n`);
      }
    }

    const assistantMessage = new Message({
      conversationId,
      role: 'assistant',
      content: assistantContent,
      hasImage: false,
      model,
    });
    await assistantMessage.save();

    res.write(`data: [DONE]\n\n`);
    res.end();

    if (previousMessages.length === 0) {
      generateTitleInBackground(conversationId, message);
    }

  } catch (err) {
    console.error(err);
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`);
    res.end();
  }
});

export default router;
