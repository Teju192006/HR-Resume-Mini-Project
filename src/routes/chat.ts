import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import https from 'https';
import { config } from '../config';
import { logger } from '../utils/logger';

const router = Router();

function getUserId(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(auth.split(' ')[1], config.jwt.secret) as { sub: string };
    return decoded.sub;
  } catch { return null; }
}

function callOpenAI(messages: { role: string; content: string }[], maxTokens = 600): Promise<string> {
  const apiKey = config.ai.openaiApiKey;
  const body = JSON.stringify({
    model: config.ai.openaiModel || 'gpt-4o-mini',
    messages,
    max_tokens: maxTokens,
    temperature: 0.7,
  });

  return new Promise((resolve, reject) => {
    const req = https.request({
      hostname: 'api.openai.com',
      path: '/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': Buffer.byteLength(body),
      },
      timeout: 30000,
    }, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (res.statusCode && res.statusCode >= 400) {
            reject(new Error(`OpenAI error ${res.statusCode}: ${parsed?.error?.message || data}`));
            return;
          }
          resolve(parsed?.choices?.[0]?.message?.content ?? '');
        } catch (e) {
          reject(new Error(`Failed to parse OpenAI response: ${data}`));
        }
      });
    });
    req.on('error', (e) => reject(new Error(`Network error: ${e.message}`)));
    req.on('timeout', () => { req.destroy(); reject(new Error('OpenAI request timed out')); });
    req.write(body);
    req.end();
  });
}

// ── POST /api/chat/generate-cover-letter ─────────────────────────────────────
router.post('/generate-cover-letter', async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

  const apiKey = config.ai.openaiApiKey;
  if (!apiKey || apiKey === 'your_openai_api_key') {
    return res.status(503).json({ success: false, error: { message: 'OpenAI API key not configured. Please set OPENAI_API_KEY in .env' } });
  }

  const { jobTitle, companyName, jobDescription, yourName } = req.body;
  if (!jobTitle && !companyName) {
    return res.status(400).json({ success: false, error: { message: 'Job title or company name is required' } });
  }

  try {
    const descSection = jobDescription?.trim()
      ? `\n\nJob Description:\n${jobDescription.trim().slice(0, 1500)}`
      : '';

    const prompt = `Write a professional cover letter for the following job application.

Applicant Name: ${yourName || 'the applicant'}
Job Title: ${jobTitle || 'the position'}
Company: ${companyName || 'the company'}${descSection}

Requirements:
- Write ONLY the body paragraphs (no greeting, no closing signature)
- 3 to 4 paragraphs
- First paragraph: express strong interest and briefly mention relevant background
- Second paragraph: highlight 2-3 specific skills or achievements relevant to the role
- Third paragraph: explain why this company/role is a great fit
- Final paragraph: call to action and thank you
- Professional, confident, and genuine tone
- Do NOT use placeholder text like [Your Name] or [Company]
- Keep it under 300 words`;

    const body = await callOpenAI([
      {
        role: 'system',
        content: 'You are an expert career coach and professional cover letter writer. Write compelling, tailored cover letters that get candidates noticed.',
      },
      { role: 'user', content: prompt },
    ], 600);

    logger.info(`Cover letter generated for user ${userId}: ${jobTitle} at ${companyName}`);
    return res.json({ success: true, data: { body: body.trim() } });
  } catch (error: any) {
    logger.error('Cover letter generation failed', { error: error?.message || error });
    return res.status(500).json({ success: false, error: { message: error?.message || 'Failed to generate cover letter. Please try again.' } });
  }
});

// ── POST /api/chat/generate-quiz ──────────────────────────────────────────────
// Generates all 20 questions for a topic upfront
router.post('/generate-quiz', async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

  const apiKey = config.ai.openaiApiKey;
  if (!apiKey || apiKey === 'your_openai_api_key') {
    return res.status(503).json({ success: false, error: { message: 'OpenAI API key not configured' } });
  }

  const { topic } = req.body;
  if (!topic) return res.status(400).json({ success: false, error: { message: 'topic is required' } });

  try {
    const prompt = `Generate exactly 20 quiz questions about "${topic}".
Rules:
- Mix difficulty: questions 1-7 easy, 8-14 medium, 15-20 hard
- For interview topics: mix behavioral, technical, and situational questions
- For subject topics: cover fundamentals to advanced concepts
- Each question should be clear and answerable in 1-3 sentences
- Return ONLY a JSON array of 20 strings, no other text

Example format:
["Question 1 text?", "Question 2 text?", ...]`;

    const reply = await callOpenAI([
      { role: 'system', content: 'You are an expert quiz generator. Return only valid JSON arrays.' },
      { role: 'user', content: prompt },
    ], 1500);

    // Parse the JSON array
    const jsonMatch = reply.match(/\[[\s\S]*\]/);
    if (!jsonMatch) throw new Error('Could not parse questions from response');
    const questions: string[] = JSON.parse(jsonMatch[0]);

    if (!Array.isArray(questions) || questions.length < 10) {
      throw new Error('Invalid questions array');
    }

    logger.info(`Generated ${questions.length} quiz questions for topic: ${topic}`);
    return res.json({ success: true, data: { questions: questions.slice(0, 20) } });
  } catch (error) {
    logger.error('Failed to generate quiz', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to generate quiz questions. Please try again.' } });
  }
});

// ── POST /api/chat/evaluate-answer ───────────────────────────────────────────
// Evaluates a single answer and returns score + feedback
router.post('/evaluate-answer', async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

  const apiKey = config.ai.openaiApiKey;
  if (!apiKey || apiKey === 'your_openai_api_key') {
    return res.status(503).json({ success: false, error: { message: 'OpenAI API key not configured' } });
  }

  const { topic, question, answer, questionNumber } = req.body;
  if (!question || !answer) {
    return res.status(400).json({ success: false, error: { message: 'question and answer are required' } });
  }

  try {
    const prompt = `You are evaluating a quiz answer for the topic "${topic}".

Question ${questionNumber}/20: ${question}

Candidate's answer: "${answer}"

Evaluate this answer and respond with ONLY a JSON object in this exact format:
{
  "score": <0, 3, or 5>,
  "verdict": "<Correct|Partially Correct|Incorrect>",
  "feedback": "<1-2 sentence explanation of the correct answer and what was right/wrong>",
  "correctAnswer": "<brief correct answer in 1-2 sentences>"
}

Scoring: Correct=5, Partially Correct=3, Incorrect=0`;

    const reply = await callOpenAI([
      { role: 'system', content: 'You are a strict but fair quiz evaluator. Return only valid JSON.' },
      { role: 'user', content: prompt },
    ], 300);

    const jsonMatch = reply.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse evaluation');
    const evaluation = JSON.parse(jsonMatch[0]);

    return res.json({ success: true, data: evaluation });
  } catch (error) {
    logger.error('Failed to evaluate answer', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to evaluate answer. Please try again.' } });
  }
});

// ── POST /api/chat/final-report ───────────────────────────────────────────────
// Generates final grade and detailed feedback
router.post('/final-report', async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

  const apiKey = config.ai.openaiApiKey;
  if (!apiKey || apiKey === 'your_openai_api_key') {
    return res.status(503).json({ success: false, error: { message: 'OpenAI API key not configured' } });
  }

  const { topic, results } = req.body;
  // results: Array of { question, answer, score, verdict, feedback }

  if (!topic || !Array.isArray(results)) {
    return res.status(400).json({ success: false, error: { message: 'topic and results are required' } });
  }

  try {
    const totalScore = results.reduce((s: number, r: { score: number }) => s + r.score, 0);
    const maxScore = results.length * 5;
    const percentage = Math.round((totalScore / maxScore) * 100);
    const grade = percentage >= 90 ? 'A' : percentage >= 80 ? 'B' : percentage >= 70 ? 'C' : percentage >= 60 ? 'D' : 'F';

    const summary = results.map((r: { question: string; answer: string; verdict: string }, i: number) =>
      `Q${i + 1}: ${r.question}\nAnswer: ${r.answer}\nVerdict: ${r.verdict}`
    ).join('\n\n');

    const prompt = `A candidate just completed a 20-question quiz on "${topic}".
Score: ${totalScore}/${maxScore} (${percentage}%) - Grade: ${grade}

Quiz results summary:
${summary}

Based on these results, provide a detailed performance report as JSON:
{
  "grade": "${grade}",
  "percentage": ${percentage},
  "totalScore": ${totalScore},
  "maxScore": ${maxScore},
  "performance": "<Excellent|Good|Average|Needs Improvement>",
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "areasToImprove": ["<area 1>", "<area 2>", "<area 3>"],
  "recommendations": ["<recommendation 1>", "<recommendation 2>", "<recommendation 3>"],
  "summary": "<2-3 sentence overall assessment of the candidate>"
}`;

    const reply = await callOpenAI([
      { role: 'system', content: 'You are an expert career coach providing detailed quiz feedback. Return only valid JSON.' },
      { role: 'user', content: prompt },
    ], 600);

    const jsonMatch = reply.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse report');
    const report = JSON.parse(jsonMatch[0]);

    return res.json({ success: true, data: report });
  } catch (error) {
    logger.error('Failed to generate final report', { error });
    return res.status(500).json({ success: false, error: { message: 'Failed to generate report. Please try again.' } });
  }
});

// ── POST /api/chat — general chat ─────────────────────────────────────────────
router.post('/', async (req: Request, res: Response) => {
  const userId = getUserId(req);
  if (!userId) return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });

  const { messages } = req.body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ success: false, error: { message: 'messages array is required' } });
  }

  const apiKey = config.ai.openaiApiKey;
  if (!apiKey || apiKey === 'your_openai_api_key') {
    return res.status(503).json({ success: false, error: { message: 'OpenAI API key not configured. Please set OPENAI_API_KEY in .env' } });
  }

  try {
    const reply = await callOpenAI([
      {
        role: 'system',
        content: `You are TalentHub AI, a helpful assistant for an HR recruitment platform.
You help candidates with job searching, resume writing, cover letters, interview preparation, and career advice.
You help HR managers with candidate screening, job posting, and recruitment best practices.
Be concise, friendly, and professional. Keep responses under 200 words unless asked for more detail.
If the user asks for a quiz, tell them you'll start one right away and ask for the topic if not specified.`,
      },
      ...messages,
    ], 500);

    return res.json({ success: true, data: { reply } });
  } catch (error: any) {
    logger.error('Chat request failed', { error: error?.message || error });
    return res.status(500).json({ success: false, error: { message: error?.message || 'Failed to get AI response' } });
  }
});

export default router;
