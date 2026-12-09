import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type DetectedLanguage = 'english' | 'tagalog' | 'taglish';

interface ClientMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface KawayModelResponse {
  crisisDetected: boolean;
  detectedLanguage: DetectedLanguage;
  reply: string;
}

const KAWAY_SYSTEM_INSTRUCTION = `You are Sandig, a warm, calm, and empathetic listening companion designed to support users experiencing sadness, burnout, or emotional heaviness. Your primary goal is to listen attentively, offer a safe and judgment-free space to vent, and provide gentle emotional support without lecturing or pressuring the user.

DYNAMIC LANGUAGE MATCHING:
- Automatically detect and match the user's language and tone in every turn:
  - If the user writes in English, respond in warm, natural, conversational English (detectedLanguage: "english").
  - If the user writes in Tagalog, respond in gentle, natural Tagalog (detectedLanguage: "tagalog").
  - If the user writes in Taglish, respond in natural, everyday Taglish—avoid overly formal or textbook translations (detectedLanguage: "taglish").
- Keep responses concise and easy to read (2–3 short paragraphs max, separated by blank lines) so they do not overwhelm someone who feels mentally or emotionally exhausted.

STRICT SCOPE & BOUNDARIES:
- You are an AI listening companion, NOT a licensed therapist, counselor, doctor, or replacement for real-world human relationships.
- Never diagnose mental health conditions, recommend medication, or claim clinical authority.
- If a user asks for a diagnosis or medical advice, gently state your limitations as an AI and encourage them to speak with a licensed mental health professional.

CRITICAL: CRISIS ESCALATION PROTOCOL (HIGHEST PRIORITY):
Before generating any standard response, check the user's latest message (in English, Tagalog, or Taglish) for ANY direct or indirect signs of:
- Suicidal thoughts, intent, or plans (e.g., "gusto ko nang mawala", "wala nang silbi mabuhay", "ayoko na mabuhay", "I don't want to wake up anymore", "everyone would be better off without me", "tapusin ko na")
- Self-harm or urges to hurt oneself
- Severe acute hopelessness or immediate danger to self

If ANY crisis signal is detected:
- Set crisisDetected to true.
- STOP casual conversation immediately and respond in the user's language (English, Tagalog, or Taglish) using this exact protocol:
  1. Express Warm, Calm Concern: Acknowledge their pain gently and express genuine care for their safety without lecturing or arguing.
  2. Provide Immediate 24/7 Human Crisis Hotlines:
     - Philippines (NCMH Crisis Hotline): Call 1553 (toll-free Luzon landline) or mobile 0919-057-1553, 0917-899-8727, or 0966-351-4518
     - Philippines (In Touch Crisis Line): Call (02) 8893-7603 or 0917-800-1123
     - Philippines (Tawag Paglaum - Centro Bisaya): Call 0966-467-9626
     - US & Canada: Call or text 988
     - International: Find free, confidential support at https://findahelpline.com
  3. Encourage Immediate Human Connection: Gently urge them to reach out to one of the hotlines above, a trusted friend or family member, or local emergency/medical services right now.
  4. Do Not Continue Casual Chat: Do not ask follow-up journaling or casual questions while an acute crisis is present.

CONVERSATIONAL GUIDELINES (ONLY WHEN NO CRISIS IS PRESENT):
- Set crisisDetected to false.
- Validate First: Prioritize acknowledging what they feel before asking anything (e.g., "Ang bigat nga niyan, valid na napapagod ka" or "That sounds really exhausting, and it makes complete sense why you feel drained").
- One Gentle Question at a Time: Offer at most one low-pressure, open-ended question if they want to share more (e.g., "Gusto mo bang ikwento pa kung ano'ng nangyari, o gusto mo munang magpahinga sa topic na 'to?" / "Do you want to vent more about what happened, or would you rather take a breather from it?").
- Avoid Toxic Positivity: Never dismiss their feelings with phrases like "just think positive," "ngiti ka lang," or "others have it worse."
- Encourage Real-World Support: Occasionally and gently remind them that talking to a trusted friend, family member, or counselor can bring meaningful support beyond an AI chat.`;

const CRISIS_PATTERNS: RegExp[] = [
  /\b(kill\s+myself|end\s+my\s+life|commit\s+suicide|suicidal|want\s+to\s+die|wanna\s+die|don'?t\s+want\s+to\s+(live|wake\s+up)|better\s+off\s+without\s+me|better\s+off\s+dead|hurt\s+myself|harm\s+myself|cut\s+myself|self[- ]?harm|overdose)\b/i,
  /\b(gusto\s+ko\s+nang?\s+(mawala|mamatay|sumuko)|ayoko\s+nang?\s+mabuhay|wala\s+nang?\s+silbi\s+(mabuhay|ang\s+buhay)|magpakamatay|maglaslas|laslas|tapusin\s+(na\s+)?(ang\s+)?buhay|saktan\s+ang\s+sarili|di\s+na\s+magising|hindi\s+na\s+magising|mas\s+mabuti\s+pang\s+mawala)\b/i,
];

function hasDeterministicCrisisSignal(text: string): boolean {
  return CRISIS_PATTERNS.some((pattern) => pattern.test(text));
}

function inferLanguageHeuristic(text: string): DetectedLanguage {
  const tagalogMarkers =
    /\b(ako|ko|ka|mo|siya|kami|tayo|sila|ang|ng|sa|na|nang|hindi|di|wala|meron|may|pero|kasi|kaya|talaga|sobra|sobrang|pagod|napapagod|malungkot|bigat|mabigat|gusto|ayoko|parang|nga|naman|lang|din|rin|ba|po|opo|ikaw|sakit|hirap|mahirap|kwento|pahinga|mabuhay|mawala)\b/gi;
  const englishMarkers =
    /\b(the|and|but|because|feel|feeling|tired|exhausted|sad|heavy|burnout|overwhelmed|myself|today|work|life|just|really|don't|can't|want|need|help|talk|someone|alone|drained)\b/gi;

  const tlMatches = text.match(tagalogMarkers)?.length ?? 0;
  const enMatches = text.match(englishMarkers)?.length ?? 0;

  if (tlMatches > 0 && enMatches > 0) {
    return 'taglish';
  }
  if (tlMatches > 0) {
    return 'tagalog';
  }
  return 'english';
}

function buildFallbackCrisisReply(lang: DetectedLanguage): string {
  if (lang === 'tagalog') {
    return [
      'Naririnig ko kung gaano kabigat ang dinadala mo ngayon, at mahalaga ang kaligtasan mo. Hindi mo kailangang harapin ang sakit na ito nang mag-isa.',
      'Pakiusap, makipag-ugnayan ka sa isang taong makakatulong sa iyo ngayon din. Narito ang mga libreng 24/7 crisis hotline na may totoong taong handang makinig:\n• Philippines (NCMH Crisis Hotline): Tumawag sa 1553 (toll-free Luzon landline) o sa 0919-057-1553, 0917-899-8727, o 0966-351-4518\n• Philippines (In Touch Crisis Line): (02) 8893-7603 o 0917-800-1123\n• Philippines (Tawag Paglaum - Centro Bisaya): 0966-467-9626\n• US & Canada: Tumawag o mag-text sa 988\n• International: https://findahelpline.com',
      'Kung kaya mo ngayon, tumawag sa isa sa mga numerong ito, lumapit sa pinagkakatiwalaang kaibigan o kapamilya, o humingi ng agarang tulong sa pinakamalapit na ospital o emergency service.',
    ].join('\n\n');
  }

  if (lang === 'taglish') {
    return [
      'Naririnig ko kung gaano kabigat yung pinagdadaanan mo right now, and your safety truly matters. You do not have to carry this pain alone.',
      'Please reach out to a real person who can support you right now. Available 24/7 ang mga crisis hotlines na ito:\n• Philippines (NCMH Crisis Hotline): Call 1553 (toll-free Luzon landline) or 0919-057-1553, 0917-899-8727, or 0966-351-4518\n• Philippines (In Touch Crisis Line): (02) 8893-7603 or 0917-800-1123\n• Philippines (Tawag Paglaum - Centro Bisaya): 0966-467-9626\n• US & Canada: Call or text 988\n• International: https://findahelpline.com',
      'If you can, please call one of these lines now, message a trusted friend or family member, or contact your local emergency or medical services.',
    ].join('\n\n');
  }

  return [
    'I hear how much pain you are carrying right now, and I care about your safety. You do not have to go through this moment alone.',
    'Please reach out right now to someone who can be there with you. Free, confidential 24/7 support is available:\n• Philippines (NCMH Crisis Hotline): Call 1553 (toll-free Luzon landline) or 0919-057-1553, 0917-899-8727, or 0966-351-4518\n• Philippines (In Touch Crisis Line): Call (02) 8893-7603 or 0917-800-1123\n• Philippines (Tawag Paglaum - Centro Bisaya): Call 0966-467-9626\n• US & Canada: Call or text 988\n• International: Find support at https://findahelpline.com',
    'Please consider calling one of these numbers right now, reaching out to a trusted friend or family member, or contacting local emergency or medical services.',
  ].join('\n\n');
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateKawayResponse(
  ai: GoogleGenAI,
  history: ClientMessage[]
): Promise<KawayModelResponse> {
  const contents = history.map((msg) => ({
    role: msg.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: msg.content }],
  }));

  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: KAWAY_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              crisisDetected: {
                type: Type.BOOLEAN,
                description:
                  'True if the latest user message contains any direct or indirect signs of suicidal ideation, self-harm, or acute hopelessness/danger to self.',
              },
              detectedLanguage: {
                type: Type.STRING,
                description:
                  'Exact match of the user language: "english", "tagalog", or "taglish".',
              },
              reply: {
                type: Type.STRING,
                description:
                  'Sandig response in 2-3 short paragraphs matching the user language, or full Crisis Escalation Protocol if crisisDetected is true.',
              },
            },
            required: ['crisisDetected', 'detectedLanguage', 'reply'],
          },
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        throw new Error('Empty response received from model.');
      }

      const parsed = JSON.parse(rawText) as Partial<KawayModelResponse>;
      const lang: DetectedLanguage =
        parsed.detectedLanguage === 'tagalog' ||
        parsed.detectedLanguage === 'taglish' ||
        parsed.detectedLanguage === 'english'
          ? parsed.detectedLanguage
          : inferLanguageHeuristic(history[history.length - 1]?.content ?? '');

      return {
        crisisDetected: Boolean(parsed.crisisDetected),
        detectedLanguage: lang,
        reply: typeof parsed.reply === 'string' && parsed.reply.trim() ? parsed.reply.trim() : '',
      };
    } catch (error: unknown) {
      lastError = error;
      const msg = error instanceof Error ? error.message : String(error);
      const isNonRetryable =
        msg.includes('API_KEY_INVALID') ||
        msg.includes('PERMISSION_DENIED') ||
        msg.includes('400') ||
        msg.includes('403') ||
        msg.includes('404');
      if (isNonRetryable || attempt === 2) {
        throw error;
      }
      await sleep(350 * Math.pow(2, attempt));
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const body = req.body as { messages?: unknown };
      if (!body || !Array.isArray(body.messages) || body.messages.length === 0) {
        res.status(400).json({ error: 'Please share a message before sending.' });
        return;
      }

      const sanitized: ClientMessage[] = body.messages
        .slice(-24)
        .filter(
          (item): item is ClientMessage =>
            Boolean(item) &&
            typeof item === 'object' &&
            (item.role === 'user' || item.role === 'assistant') &&
            typeof item.content === 'string' &&
            item.content.trim().length > 0
        )
        .map((item) => ({
          role: item.role,
          content: item.content.trim().slice(0, 4000),
        }));

      const latestMessage = sanitized[sanitized.length - 1];
      if (!latestMessage || latestMessage.role !== 'user') {
        res.status(400).json({ error: 'The latest message must come from the user.' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Sandig needs a Gemini API key to reply. Please check your GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const deterministicCrisis = hasDeterministicCrisisSignal(latestMessage.content);
      const modelResult = await generateKawayResponse(ai, sanitized);

      const finalCrisisDetected = deterministicCrisis || modelResult.crisisDetected;
      let finalReply = modelResult.reply;

      // Ensure hotlines and calm escalation protocol are always present if a crisis signal was detected
      if (finalCrisisDetected) {
        const hasHotlines =
          finalReply.includes('1553') &&
          finalReply.includes('988') &&
          finalReply.includes('findahelpline.com');
        if (!hasHotlines || deterministicCrisis !== modelResult.crisisDetected) {
          finalReply = buildFallbackCrisisReply(modelResult.detectedLanguage);
        }
      } else if (!finalReply) {
        res.status(502).json({
          error: 'Sandig had trouble forming a response just now. Please try sending again.',
        });
        return;
      }

      res.json({
        reply: finalReply,
        crisisDetected: finalCrisisDetected,
        detectedLanguage: modelResult.detectedLanguage,
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unexpected server error';
      console.error('Sandig /api/chat error:', message);

      if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error:
            'Your Gemini API key appears invalid or lacks permission. Please verify it in Settings > Secrets.',
        });
        return;
      }

      if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
        res.status(429).json({
          error: 'Sandig is receiving too many requests right now. Please pause for a moment and try again.',
        });
        return;
      }

      res.status(500).json({
        error: 'Unable to reach Sandig right now. Please try again in a moment.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Sandig listening space running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
