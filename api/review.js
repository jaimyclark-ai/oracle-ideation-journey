// api/review.js: Vercel serverless function that reviews one step.
// The Anthropic key and the review prompt both stay on the server. The browser
// sends only the step number and the form answers, so this address can't be
// used to run other prompts on your key.
import { buildReviewPrompt, decide, emptyForms } from '../journeyCore.js';

const MODEL = process.env.REVIEW_MODEL || 'claude-sonnet-4-6';
const MAX_CHARS = 60000;

// The submitted form must have the same shape as the empty one.
function sameShape(value, model) {
  if (typeof model === 'string') return typeof value === 'string';
  if (Array.isArray(model)) {
    return Array.isArray(value) && value.length <= 20 &&
      value.every(v => (model.length ? sameShape(v, model[0]) : typeof v === 'string'));
  }
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value) &&
    Object.keys(value).length === Object.keys(model).length &&
    Object.keys(model).every(k => sameShape(value[k], model[k]));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { step, forms } = req.body || {};
  const blank = emptyForms();
  if (!Number.isInteger(step) || step < 0 || step >= blank.length ||
      !Array.isArray(forms) || forms.length !== blank.length || !forms.every((f, i) => sameShape(f, blank[i]))) {
    return res.status(400).json({ error: 'That submission could not be read. Refresh the page and try again.' });
  }
  if (JSON.stringify(forms).length > MAX_CHARS) {
    return res.status(413).json({ error: 'Your answers are too long to review. Shorten them and try again.' });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('ANTHROPIC_API_KEY is not configured');
    return res.status(500).json({ error: 'The reviewer is not set up yet. Please tell your Oracle contact.' });
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4000,
        messages: [{ role: 'user', content: buildReviewPrompt(step, forms) }],
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(`Anthropic ${response.status}: ${data?.error?.message}`);

    const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
    const raw = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
    return res.status(200).json(decide(step, forms[step], raw));
  } catch (err) {
    console.error('Review failed:', err);
    return res.status(502).json({ error: 'The reviewer is unavailable right now. Your answers are saved. Please try again in a minute.' });
  }
}
