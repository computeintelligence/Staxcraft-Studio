/**
 * Models offered by the studio's model picker.
 *
 * Availability is per Cloudflare account, not universal: a retired model
 * answers 410, a paid-only one answers 403 and an unknown id answers 400, so
 * each entry carries whether this account can actually run it right now.
 */
export const AI_MODEL_CHOICES = [
  {
    id: '@cf/zai-org/glm-5.3',
    label: 'Base 1',
    note: '1M context · agentic coding',
    selectable: true,
  },
  {
    id: '@cf/deepseek-ai/deepseek-v4-pro-0813',
    label: 'DeepSeek V4 Pro',
    note: 'Retired by Cloudflare',
    selectable: false,
  },
  {
    id: '@cf/moonshotai/kimi-k2.7-code',
    label: 'Kimi K2.7 Code',
    note: 'Retired by Cloudflare',
    selectable: false,
  },
  {
    id: '@cf/deepseek-ai/deepseek-v4.1-flash-1017',
    label: 'DeepSeek V4.1 Flash',
    note: 'Needs the Workers Paid plan',
    selectable: true,
  },
  {
    id: '@cf/qwen/qwen3.8-27b',
    label: 'Qwen 3.8 27B',
    note: '262k context · tool calls',
    selectable: true,
  },
];

export const DEFAULT_AI_MODEL = '@cf/qwen/qwen3.8-27b';

/** The chosen model is a builder preference, so it survives a reload. */
export const AI_MODEL_STORAGE_KEY = 'ai-studio:model';

export function aiModelLabel(id) {
  const choice = AI_MODEL_CHOICES.find((entry) => entry.id === id);
  return choice ? choice.label : 'Qwen 3.8 27B';
}
