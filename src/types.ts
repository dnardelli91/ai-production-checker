export interface CheckResult {
  name: string;
  status: 'pass' | 'warn' | 'fail' | 'skip';
  message: string;
  details?: string[];
}

export interface ChecklistItem {
  id: string;
  name: string;
  description: string;
  run: (input: ChecklistInput) => Promise<CheckResult>;
}

export interface ChecklistInput {
  featureName: string;
  modelProvider: string;      // e.g., "openai", "anthropic", "custom"
  modelName: string;          // e.g., "gpt-4o", "claude-3-sonnet"
  callsPerDay: number;
  avgLatencyMs: number;
  hasFallback: boolean;
  fallbackStrategy?: string;
  outputType: 'text' | 'json' | 'structured';
  isDeterministic: boolean;   // does same input always give same output?
  retryPolicy?: string;
  timeoutMs?: number;
}
