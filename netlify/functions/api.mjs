import { GoogleGenAI } from '@google/genai';

const json = (body, statusCode = 200) => ({
  statusCode,
  headers: {
    'content-type': 'application/json',
  },
  body: JSON.stringify(body),
});

const parseBody = (event) => {
  if (!event.body) return {};
  const raw = event.isBase64Encoded
    ? Buffer.from(event.body, 'base64').toString('utf8')
    : event.body;
  return JSON.parse(raw);
};

const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

const cleanJsonText = (text = '') => {
  let clean = text.trim();
  if (clean.startsWith('```')) {
    const lines = clean.split('\n');
    if (lines[0].startsWith('```')) lines.shift();
    if (lines[lines.length - 1]?.startsWith('```')) lines.pop();
    clean = lines.join('\n').trim();
  }
  return clean;
};

const isTransientGeminiError = (err) => {
  const errMsg = String(err?.message || err);
  return (
    errMsg.includes('503') ||
    errMsg.includes('status: 503') ||
    errMsg.includes('UNAVAILABLE') ||
    errMsg.includes('429') ||
    errMsg.includes('RESOURCE_EXHAUSTED') ||
    errMsg.includes('overloaded')
  );
};

const generateWithRetry = async (ai, prompt) => {
  let response;
  let callError = null;
  let delay = 1000;

  for (let i = 0; i < 3; i += 1) {
    try {
      response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.7,
        },
      });
      callError = null;
      break;
    } catch (err) {
      callError = err;
      if (isTransientGeminiError(err) && i < 2) {
        await new Promise((resolve) => setTimeout(resolve, delay));
        delay *= 2;
      } else {
        break;
      }
    }
  }

  if (callError) throw callError;
  return response;
};

const fallbackScore = (newIdea) => {
  const wordCount = newIdea.trim().split(/\s+/).filter(Boolean).length;

  let novelty = 12;
  if (wordCount > 6) novelty += 6;
  if (wordCount > 15) novelty += 6;
  if (wordCount > 25) novelty += 5;
  if (newIdea.match(/(should|must|ought|fundamentally|essential|critical|vital|indeed)/i)) novelty += 4;
  novelty = Math.min(33, novelty);

  let specificity = 10;
  if (wordCount > 10) specificity += 6;
  if (wordCount > 20) specificity += 7;
  if (newIdea.match(/\d+/)) specificity += 5;
  if (newIdea.match(/(such as|for example|including|specifically|instance)/i)) specificity += 5;
  specificity = Math.min(33, specificity);

  let feasibility = 10;
  if (wordCount > 8) feasibility += 5;
  if (newIdea.match(/(because|since|therefore|resulting|consequently|so that|in order to|leads to)/i)) feasibility += 7;
  if (newIdea.match(/(,|;|:)/)) feasibility += 5;
  feasibility = Math.min(34, feasibility);

  return {
    novelty,
    specificity,
    feasibility,
    diagnosis: `Great effort! [Writing Coach Backup Active]: Your thesis is ${wordCount} words long. To grow your plant further, focus on introducing more unique insights, concrete examples, and strong supportive reasons!`,
  };
};

const score = async (payload) => {
  const { seed, history, new_idea: newIdea } = payload;

  if (!newIdea || !newIdea.trim()) {
    return json({ error: 'New iteration idea text is required.' }, 400);
  }

  const ai = getAiClient();
  if (!ai) {
    const wordCount = newIdea.trim().split(/\s+/).length;
    return json({
      novelty: Math.min(33, Math.max(5, Math.floor(wordCount / 3))),
      specificity: Math.min(33, Math.max(5, Math.floor(wordCount / 2))),
      feasibility: Math.min(34, Math.max(5, Math.floor(wordCount / 2.5))),
      diagnosis: 'Nice attempt! (No GEMINI_API_KEY configured): Try adding more specific evidence and connecting a real Gemini key to get live writing teacher feedback!',
    });
  }

  const historyText = Array.isArray(history) && history.length > 0
    ? history.map((h, idx) => `Version ${idx + 1}: "${h}"`).join('\n')
    : 'None (this is the first version)';

  const prompt = `You are a supportive middle school writing coach for a class 7-8 essay game. Score the student's thesis statement or essay argument iteration on three dimensions (0 to 33 points each, max 99 or 100 total):

- Novelty (Original Voice): how engaging, fresh, and hook-like is their claim or argument compared to generic answers?
- Specificity (Evidence & Detail): does it include concrete reasons, specific details, or examples, or is it vague and repetitive?
- Feasibility (Logical Reasoning): is the argument logical, clear, persuasive, and convincing?

Essay Topic Choice: "${seed}"
Previous iterations:
${historyText}

New iteration/argument: "${newIdea}"

Act as an encouraging, friendly middle school writing teacher. Keep the feedback (diagnosis) to one clear, actionable, supportive sentence helping them improve further.
Respond ONLY in raw JSON with no markdown, no backticks, no explanation:
{"novelty": N, "specificity": N, "feasibility": N, "diagnosis": "one short sentence of supportive coaching feedback"}`;

  try {
    const response = await generateWithRetry(ai, prompt);
    const parsed = JSON.parse(cleanJsonText(response?.text || ''));

    return json({
      novelty: Math.min(33, Math.max(0, Number(parsed.novelty) || 0)),
      specificity: Math.min(33, Math.max(0, Number(parsed.specificity) || 0)),
      feasibility: Math.min(34, Math.max(0, Number(parsed.feasibility) || 0)),
      diagnosis: typeof parsed.diagnosis === 'string'
        ? parsed.diagnosis
        : 'Good iteration. Continue to refine elements!',
    });
  } catch (err) {
    console.error('Score generation failed:', err);
    return json(fallbackScore(newIdea));
  }
};

const fallbackInsights = (history) => {
  const scores = history.map((h) => {
    const q = h.qualityAnalysis || {};
    return (q.novelty || 0) + (q.specificity || 0) + (q.feasibility || 0);
  });
  const trend = (scores[scores.length - 1] || 0) - (scores[0] || 0);
  const totalWords = history.reduce((sum, h) => sum + String(h.text || '').split(/\s+/).filter(Boolean).length, 0);

  let card1 = {
    title: 'Clear Effort and Growth',
    body: 'You demonstrated great persistence by iterating on your initial thoughts. Your writing shows an encouraging progression towards building a stronger argument.',
  };
  let card2 = {
    title: 'Precision and Details Needed',
    body: 'At times, your iterations remained descriptive rather than analytical. Adding concrete numbers or illustrative examples would make your thesis statement much more persuasive.',
  };

  if (trend > 10) {
    card1 = {
      title: 'Inspiring Positive Progression',
      body: 'You made notable strides, raising your score as you iterated. This demonstrates an active response to coaching feedback and a willingness to deepen your thinking.',
    };
  } else if (trend < -5) {
    card1 = {
      title: 'Exploration of Different Paths',
      body: 'You actively explored diverse angles across your brainstorming. Even when scores fluctuated, testing alternative ideas is a crucial part of the writing process.',
    };
  }

  if (totalWords < 20) {
    card2 = {
      title: 'Expand Word Count for Detail',
      body: 'Your responses are a bit too brief, which limits your score. Try expanding your explanations with more descriptive words to clearly articulate your stance.',
    };
  }

  return [
    card1,
    card2,
    {
      title: 'Map Out Logical Proofs',
      body: "In your next session, try starting with a 'because' statement to connect your core argument directly to its evidence.",
    },
  ];
};

const insights = async (payload) => {
  const { history } = payload;

  if (!Array.isArray(history) || history.length === 0) {
    return json([
      {
        title: 'Starting the Journey',
        body: "You've taken the first step toward refining your ideas. Remember that every iteration brings more clarity.",
      },
      {
        title: 'Expand Your Evidence',
        body: 'Focus on adding specific details and statistics to make your assertions more solid and undeniable.',
      },
      {
        title: 'Focus on Feasibility',
        body: 'Ensure your points follow a clear logical flow from cause to effect to convince your readers.',
      },
    ]);
  }

  const ai = getAiClient();
  if (!ai) return json(fallbackInsights(history));

  const historyText = history.map((item, idx) => {
    const quality = item.qualityAnalysis || {};
    return `Iteration ${idx + 1}:
- Idea: "${item.text || ''}"
- Scores: Novelty: ${quality.novelty || 0}, Specificity: ${quality.specificity || 0}, Feasibility: ${quality.feasibility || 0}
- Diagnosis: "${quality.diagnosis || ''}"`;
  }).join('\n\n');

  const prompt = `A student just completed an idea iteration exercise. Here is their full iteration history in order:

${historyText}

Generate exactly 3 short insight cards for this student. Each card has:
- A title (3-5 words)
- A body (2 sentences max)

Focus on:
Card 1: What they did well across their iterations
Card 2: The single biggest pattern holding their scores back
Card 3: One concrete thing to try differently next time

Respond ONLY in raw JSON, no markdown, no backticks:
[
  {"title": "...", "body": "..."},
  {"title": "...", "body": "..."},
  {"title": "...", "body": "..."}
]`;

  try {
    const response = await generateWithRetry(ai, prompt);
    const parsed = JSON.parse(cleanJsonText(response?.text || ''));
    if (Array.isArray(parsed) && parsed.length === 3) return json(parsed);
    throw new Error('Invalid structure returned by Gemini for insights.');
  } catch (err) {
    console.error('Insights generation failed:', err);
    return json([
      {
        title: 'Persistence and Dedication',
        body: 'You worked hard through multiple rounds of suggestions. This dedication is exactly what leads to writing excellence!',
      },
      {
        title: 'Vague Supporting Evidence',
        body: 'Your argument is interesting, but lacks concrete evidence. Incorporating real examples, names, or metrics will elevate your authority.',
      },
      {
        title: 'Embrace Logical Structure',
        body: 'Next time, use clear causal connectives to show exactly why your claim is true and how it works.',
      },
    ]);
  }
};

export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  const route = event.path.split('/').filter(Boolean).at(-1);

  try {
    const payload = parseBody(event);
    if (route === 'score') return score(payload);
    if (route === 'insights') return insights(payload);
    return json({ error: 'Not found' }, 404);
  } catch (err) {
    console.error('API request failed:', err);
    return json({ error: 'Invalid request body' }, 400);
  }
};
