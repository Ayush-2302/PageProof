const DEFAULT_MODEL = 'llama3.1:latest';

const REMEDIATION_SCHEMA = {
  type: 'object',
  properties: {
    remediations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          ruleId: { type: 'string' },
          wcagCriteria: { type: 'string' },
          summary: { type: 'string' },
          steps: { type: 'array', items: { type: 'string' } },
          codeExample: { type: 'string' },
        },
        required: ['ruleId', 'summary', 'steps'],
      },
    },
  },
  required: ['remediations'],
};

export async function generateRemediationSuggestions({
  pageUrl,
  violations,
  enabled = true,
  timeoutMs = Number(process.env.OLLAMA_TIMEOUT_MS || 45000),
  fetchFn = fetch,
}) {
  const baseUrl = (process.env.OLLAMA_BASE_URL || '').trim().replace(/\/+$/, '');
  if (!enabled || !baseUrl || !Array.isArray(violations) || violations.length === 0) {
    return { status: 'skipped', model: null, byRuleId: {} };
  }

  const model = (process.env.OLLAMA_MODEL || DEFAULT_MODEL).trim();
  const apiKey = (process.env.OLLAMA_API_KEY || '').trim();

  const topRules = violations.slice(0, 8).map((v) => ({
    ruleId: v.ruleId,
    impact: v.impact,
    help: v.help,
    description: v.description,
    sampleSelector: v.nodes?.[0]?.target?.join(' ') || '',
    sampleHtml: (v.nodes?.[0]?.html || '').slice(0, 280),
  }));

  const prompt = [
    `Review these Axe-core accessibility findings for ${pageUrl}.`,
    'For each ruleId in the input list, provide concise, practical developer remediation guidance.',
    'Do not claim legal compliance or certification.',
    'Return valid JSON matching the schema.',
    'Input findings JSON:',
    JSON.stringify(topRules),
  ].join('\n');

  const headers = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  try {
    const res = await fetchFn(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers,
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        model,
        stream: false,
        messages: [
          {
            role: 'system',
            content:
              'You are a senior web accessibility engineer. Respond only with JSON matching the requested schema.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        format: REMEDIATION_SCHEMA,
        options: {
          temperature: 0.2,
        },
      }),
    });

    if (!res.ok) {
      throw new Error(`Ollama returned HTTP ${res.status}`);
    }

    const data = await res.json();
    const rawText = data?.message?.content?.trim();
    if (!rawText) {
      return { status: 'failed', model, byRuleId: {} };
    }

    const parsed = JSON.parse(rawText);
    const byRuleId = {};
    for (const item of parsed?.remediations || []) {
      if (item?.ruleId) {
        byRuleId[item.ruleId] = {
          summary: String(item.summary || ''),
          steps: Array.isArray(item.steps) ? item.steps.map(String).slice(0, 4) : [],
          codeExample: item.codeExample ? String(item.codeExample) : null,
          wcagCriteria: item.wcagCriteria ? String(item.wcagCriteria) : null,
        };
      }
    }

    return { status: 'generated', model, byRuleId };
  } catch (err) {
    console.warn('[PageProof Ollama] Optional remediation failed:', err?.message || err);
    return { status: 'failed', model, byRuleId: {} };
  }
}
