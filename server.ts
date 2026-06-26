import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Gemini Client
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = apiKey ? new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  }) : null;

  // Scoring API Route
  app.post('/api/score', async (req, res) => {
    try {
      const { seed, history, new_idea } = req.body;
      
      if (!new_idea || !new_idea.trim()) {
        return res.status(400).json({ error: 'New iteration idea text is required.' });
      }

      if (!ai) {
        // Fallback scoring logic if Gemini API key is not present/configured
        const wordCount = new_idea.trim().split(/\s+/).length;
        const novelty = Math.min(33, Math.max(5, Math.floor(wordCount / 3)));
        const specificity = Math.min(33, Math.max(5, Math.floor(wordCount / 2)));
        const feasibility = Math.min(34, Math.max(5, Math.floor(wordCount / 2.5)));
        return res.json({
          novelty,
          specificity,
          feasibility,
          diagnosis: "Nice attempt! (No GEMINI_API_KEY configured): Try adding more specific evidence and connecting a real Gemini key to get live writing teacher feedback!"
        });
      }

      const historyText = Array.isArray(history) && history.length > 0
        ? history.map((h: any, idx: number) => `Version ${idx + 1}: "${h}"`).join('\n')
        : 'None (this is the first version)';

      const prompt = `You are a supportive middle school writing coach for a class 7-8 essay game. Score the student's thesis statement or essay argument iteration on three dimensions (0 to 33 points each, max 99 or 100 total):

- Novelty (Original Voice): how engaging, fresh, and hook-like is their claim or argument compared to generic answers?
- Specificity (Evidence & Detail): does it include concrete reasons, specific details, or examples, or is it vague and repetitive?
- Feasibility (Logical Reasoning): is the argument logical, clear, persuasive, and convincing?

Essay Topic Choice: "${seed}"
Previous iterations:
${historyText}

New iteration/argument: "${new_idea}"

Act as an encouraging, friendly middle school writing teacher. Keep the feedback (diagnosis) to one clear, actionable, supportive sentence helping them improve further.
Respond ONLY in raw JSON with no markdown, no backticks, no explanation:
{"novelty": N, "specificity": N, "feasibility": N, "diagnosis": "one short sentence of supportive coaching feedback"}`;

      let response;
      let retries = 3;
      let delay = 1000;
      let callError = null;

      for (let i = 0; i < retries; i++) {
        try {
          response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              temperature: 0.7,
            }
          });
          callError = null;
          break; // Success
        } catch (err: any) {
          callError = err;
          const errMsg = String(err.message || err);
          const isTransient = errMsg.includes('503') || errMsg.includes('status: 503') || errMsg.includes('UNAVAILABLE') || errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('overloaded');
          if (isTransient && i < retries - 1) {
            console.warn(`Transient Gemini API error (attempt ${i + 1}/${retries}). Retrying in ${delay}ms... Error: ${errMsg}`);
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2; // Exponential backoff
          } else {
            break;
          }
        }
      }

      if (callError) {
        console.warn('Gemini API call failed after retries or with non-transient error. Invoking resilient local fallback mechanism.', callError);
        // Resilient, high-quality heuristic local fallback scoring
        const wordCount = new_idea.trim().split(/\s+/).filter(Boolean).length;
        
        let novelty = 12;
        if (wordCount > 6) novelty += 6;
        if (wordCount > 15) novelty += 6;
        if (wordCount > 25) novelty += 5;
        if (new_idea.match(/(should|must|ought|fundamentally|essential|critical|vital|indeed)/i)) novelty += 4;
        novelty = Math.min(33, novelty);

        let specificity = 10;
        if (wordCount > 10) specificity += 6;
        if (wordCount > 20) specificity += 7;
        if (new_idea.match(/\d+/)) specificity += 5; // Has number, date, or statistic
        if (new_idea.match(/(such as|for example|including|specifically|instance)/i)) specificity += 5;
        specificity = Math.min(33, specificity);

        let feasibility = 10;
        if (wordCount > 8) feasibility += 5;
        if (new_idea.match(/(because|since|therefore|resulting|consequently|so that|in order to|leads to)/i)) feasibility += 7;
        if (new_idea.match(/(,|;|:)/)) feasibility += 5; // complex sentence structure
        feasibility = Math.min(34, feasibility);

        return res.json({
          novelty,
          specificity,
          feasibility,
          diagnosis: `🌟 Great effort! [Writing Coach Backup Active]: Your thesis is ${wordCount} words long. To grow your plant further, focus on introducing more unique insights (originality), concrete examples (specificity), and strong supportive reasons (feasibility)!`
        });
      }

      let text = response?.text || '';
      
      // Clean up markdown markers if Gemini returned them
      text = text.trim();
      if (text.startsWith('```')) {
        const lines = text.split('\n');
        if (lines[0].startsWith('```')) {
          lines.shift();
        }
        if (lines[lines.length - 1].startsWith('```')) {
          lines.pop();
        }
        text = lines.join('\n').trim();
      }

      try {
        const parsed = JSON.parse(text);
        
        // Ensure values are numbers and capped appropriately
        const novelty = Math.min(33, Math.max(0, Number(parsed.novelty) || 0));
        const specificity = Math.min(33, Math.max(0, Number(parsed.specificity) || 0));
        const feasibility = Math.min(34, Math.max(0, Number(parsed.feasibility) || 0));
        const diagnosis = typeof parsed.diagnosis === 'string' ? parsed.diagnosis : 'Good iteration. Continue to refine elements!';

        return res.json({
          novelty,
          specificity,
          feasibility,
          diagnosis
        });
      } catch (parseErr) {
        console.error("JSON parse error on response:", text, parseErr);
        // Heuristic fallback on parse failure
        return res.json({
          novelty: 15,
          specificity: 15,
          feasibility: 15,
          diagnosis: "Your iteration has been catalogued, but the parsing response was irregular. Try adding more concrete details."
        });
      }

    } catch (err: any) {
      console.error('Error calling Gemini API:', err);
      // Fallback response instead of error status
      const wordCount = String(req.body?.new_idea || '').trim().split(/\s+/).filter(Boolean).length;
      return res.json({
        novelty: 15,
        specificity: 15,
        feasibility: 15,
        diagnosis: `Great job keeping at it! We recorded your statement of ${wordCount} words. Continue to expand your arguments with specific examples and logical proofs to nurture your growth!`
      });
    }
  });

  // Insights API Route
  app.post('/api/insights', async (req, res) => {
    try {
      const { history } = req.body;
      if (!Array.isArray(history) || history.length === 0) {
        return res.json([
          {
            title: "Starting the Journey",
            body: "You've taken the first step toward refining your ideas. Remember that every iteration brings more clarity."
          },
          {
            title: "Expand Your Evidence",
            body: "Focus on adding specific details and statistics to make your assertions more solid and undeniable."
          },
          {
            title: "Focus on Feasibility",
            body: "Ensure your points follow a clear logical flow from cause to effect to convince your readers."
          }
        ]);
      }

      const historyText = history.map((item: any, idx: number) => {
        const quality = item.qualityAnalysis || {};
        return `Iteration ${idx + 1}:
- Idea: "${item.text || ''}"
- Scores: Novelty: ${quality.novelty || 0}, Specificity: ${quality.specificity || 0}, Feasibility: ${quality.feasibility || 0}
- Diagnosis: "${quality.diagnosis || ''}"`;
      }).join('\n\n');

      if (!ai) {
        // Offline / fallback insights
        const scores = history.map((h: any) => {
          const q = h.qualityAnalysis || {};
          return (q.novelty || 0) + (q.specificity || 0) + (q.feasibility || 0);
        });
        const firstScore = scores[0] || 0;
        const lastScore = scores[scores.length - 1] || 0;
        const trend = lastScore - firstScore;

        let card1 = { title: "Clear Effort and Growth", body: "You demonstrated great persistence by iterating on your initial thoughts. Your writing shows an encouraging progression towards building a stronger argument." };
        let card2 = { title: "Precision and Details Needed", body: "At times, your iterations remained descriptive rather than analytical. Adding concrete numbers or illustrative examples would make your thesis statement much more persuasive." };
        let card3 = { title: "Map Out Logical Proofs", body: "In your next session, try starting with a 'because' statement to connect your core argument directly to its evidence." };

        if (trend > 10) {
          card1 = { title: "Inspiring Positive Progression", body: "You made notable strides, raising your score as you iterated. This demonstrates an active response to coaching feedback and a willingness to deepen your thinking." };
        } else if (trend < -5) {
          card1 = { title: "Exploration of Different Paths", body: "You actively explored diverse angles across your brainstorming. Even when scores fluctuated, testing alternative ideas is a crucial part of the writing process." };
        }

        const totalWords = history.reduce((sum: number, h: any) => sum + String(h.text || '').split(/\s+/).filter(Boolean).length, 0);
        if (totalWords < 20) {
          card2 = { title: "Expand Word Count for Detail", body: "Your responses are a bit too brief, which limits your score. Try expanding your explanations with more descriptive words to clearly articulate your stance." };
        }

        return res.json([card1, card2, card3]);
      }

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

      let response;
      let retries = 3;
      let delay = 1000;
      let callError = null;

      for (let i = 0; i < retries; i++) {
        try {
          response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: prompt,
            config: {
              responseMimeType: "application/json",
              temperature: 0.7,
            }
          });
          callError = null;
          break;
        } catch (err: any) {
          callError = err;
          const errMsg = String(err.message || err);
          const isTransient = errMsg.includes('503') || errMsg.includes('status: 503') || errMsg.includes('UNAVAILABLE') || errMsg.includes('429') || errMsg.includes('RESOURCE_EXHAUSTED') || errMsg.includes('overloaded');
          if (isTransient && i < retries - 1) {
            console.warn(`Transient Gemini API error (attempt ${i + 1}/${retries}) for insights. Retrying in ${delay}ms...`);
            await new Promise(resolve => setTimeout(resolve, delay));
            delay *= 2;
          } else {
            break;
          }
        }
      }

      if (callError) {
        throw callError;
      }

      let text = response?.text || '';
      text = text.trim();
      if (text.startsWith('```')) {
        const lines = text.split('\n');
        if (lines[0].startsWith('```')) lines.shift();
        if (lines[lines.length - 1].startsWith('```')) lines.pop();
        text = lines.join('\n').trim();
      }

      const parsed = JSON.parse(text);
      if (Array.isArray(parsed) && parsed.length === 3) {
        return res.json(parsed);
      } else {
        throw new Error("Invalid structure returned by Gemini for insights.");
      }

    } catch (err) {
      console.error("Error generating insights:", err);
      return res.json([
        {
          title: "Persistence and Dedication",
          body: "You worked hard through multiple rounds of suggestions. This dedication is exactly what leads to writing excellence!"
        },
        {
          title: "Vague Supporting Evidence",
          body: "Your argument is interesting, but lacks concrete evidence. Incorporating real examples, names, or metrics will elevate your authority."
        },
        {
          title: "Embrace Logical Structure",
          body: "Next time, use clear causal connectives to show exactly why your claim is true and how it works."
        }
      ]);
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { 
        middlewareMode: true,
        hmr: false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
