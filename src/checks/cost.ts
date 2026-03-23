import { ChecklistItem, ChecklistInput, CheckResult } from '../types';

// Approximate pricing per 1M tokens (input + output combined)
const PRICING: Record<string, { input: number; output: number }> = {
  'openai-gpt-4o':           { input: 15,   output: 60   },
  'openai-gpt-4o-mini':      { input: 0.75, output: 3    },
  'openai-gpt-4-turbo':      { input: 30,   output: 90   },
  'anthropic-claude-3-5-sonnet': { input: 3, output: 15 },
  'anthropic-claude-3-haiku':    { input: 0.25, output: 1.25 },
  'google-gemini-1.5-pro':   { input: 3.5,  output: 10.5 },
  'google-gemini-1.5-flash': { input: 0.075, output: 0.3 },
  'custom':                  { input: 5,    output: 20   },
};

/**
 * Estimates daily/monthly cost based on call volume and model.
 */
export const costCheck: ChecklistItem = {
  id: 'cost',
  name: 'Cost Estimation',
  description: 'Estimates daily and monthly cost based on call volume and model pricing.',

  async run(input: ChecklistInput): Promise<CheckResult> {
    const details: string[] = [];
    const callsPerDay = input.callsPerDay;

    // Estimate tokens per call
    const avgInputTokens = 500;
    const avgOutputTokens = 300;
    const tokensPerCall = avgInputTokens + avgOutputTokens;

    const key = `${input.modelProvider.toLowerCase()}-${input.modelName.toLowerCase()}`;
    const pricing = PRICING[key] || PRICING['custom'];

    const costPer1M = pricing.input + pricing.output;
    const costPerCall = (tokensPerCall / 1_000_000) * costPer1M;

    const dailyCost = costPerCall * callsPerDay;
    const monthlyCost = dailyCost * 30;

    details.push(`Model: ${input.modelProvider}/${input.modelName}`);
    details.push(`Pricing used: $${costPer1M}/1M tokens (input+output combined)`);
    details.push(`Est. tokens/call: ~${tokensPerCall} (${avgInputTokens} in + ${avgOutputTokens} out)`);
    details.push(`Cost/call: ~$${costPerCall.toFixed(4)}`);
    details.push(`Daily cost (${callsPerDay.toLocaleString()} calls): ~$${dailyCost.toFixed(2)}`);
    details.push(`Monthly cost: ~$${monthlyCost.toFixed(2)}`);

    let status: CheckResult['status'] = 'pass';
    let message = `Cost estimate: ~$${monthlyCost.toFixed(2)}/month — within budget.`;

    if (monthlyCost > 10000) {
      status = 'fail';
      message = `Monthly cost ($${monthlyCost.toFixed(2)}) exceeds $10K — requires approval.`;
      details.push('⚠️  RECOMMENDATION: Consider model downgrading, caching, or batch processing.');
    } else if (monthlyCost > 1000) {
      status = 'warn';
      message = `Monthly cost ($${monthlyCost.toFixed(2)}) is significant — monitor closely.`;
      details.push('💡 Consider implementing response caching or model fine-tuning for cost reduction.');
    }

    return { name: this.name, status, message, details };
  },
};
