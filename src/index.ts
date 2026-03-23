#!/usr/bin/env node
import chalk from 'chalk';
import { Command } from 'commander';
import { ChecklistInput } from './types';
import { consistencyCheck } from './checks/consistency';
import { latencyCheck } from './checks/latency';
import { costCheck } from './checks/cost';
import { failureModeCheck } from './checks/failure';
import { fallbackCheck } from './checks/fallback';

const program = new Command();

program
  .name('ai-check')
  .description('AI Production Readiness Checker — evaluate if an AI feature is safe to ship')
  .version('1.0.0')
  .requiredOption('-n, --name <name>', 'AI feature name')
  .requiredOption('-p, --provider <provider>', 'Model provider (e.g., openai, anthropic, google, custom)')
  .requiredOption('-m, --model <model>', 'Model name (e.g., gpt-4o, claude-3-sonnet)')
  .requiredOption('-c, --calls <number>', 'Estimated calls per day', (v) => parseInt(v, 10))
  .requiredOption('-l, --latency <ms>', 'Average latency in ms', (v) => parseInt(v, 10))
  .option('--fallback', 'Has a fallback strategy (default: false)', false)
  .option('--fallback-strategy <strategy>', 'Fallback strategy description')
  .option('--output-type <type>', 'Output type: text, json, structured (default: text)', 'text')
  .option('--deterministic', 'Output is deterministic (same input = same output)', false)
  .option('--timeout <ms>', 'API timeout in ms', (v) => parseInt(v, 10))
  .option('--retry <policy>', 'Retry policy description')
  .option('--json', 'Output results as JSON')
  .option('--quick', 'Run only critical checks');

const CHECKS = [consistencyCheck, latencyCheck, costCheck, failureModeCheck, fallbackCheck];

function statusIcon(s: string): string {
  switch (s) {
    case 'pass': return chalk.green('✅ PASS');
    case 'warn': return chalk.yellow('⚠️  WARN');
    case 'fail': return chalk.red('❌ FAIL');
    case 'skip': return chalk.gray('⏭️  SKIP');
    default: return s;
  }
}

async function runChecks(input: ChecklistInput, quick = false): Promise<void> {
  const checks = quick ? CHECKS.filter(c => ['consistency', 'failure', 'fallback'].includes(c.id)) : CHECKS;
  console.log(chalk.bold(`\n🔍 Running ${checks.length} checks for: ${input.featureName}\n`));
  console.log(chalk.dim('─'.repeat(60)));

  const results = [];
  for (const check of checks) {
    const result = await check.run(input);
    results.push(result);
    console.log(`\n${statusIcon(result.status)} ${chalk.bold(result.name)}`);
    console.log(`   ${result.message}`);
    if (result.details && result.details.length > 0) {
      for (const d of result.details) {
        console.log(`   ${chalk.dim(d)}`);
      }
    }
    console.log(chalk.dim('─'.repeat(60)));
  }

  // Summary
  const passed = results.filter(r => r.status === 'pass').length;
  const warned = results.filter(r => r.status === 'warn').length;
  const failed = results.filter(r => r.status === 'fail').length;

  console.log(chalk.bold('\n📊 SUMMARY'));
  console.log(`   ${chalk.green('✅ Pass:')} ${passed}`);
  console.log(`   ${chalk.yellow('⚠️  Warn:')} ${warned}`);
  console.log(`   ${chalk.red('❌ Fail:')} ${failed}`);

  if (failed > 0) {
    console.log(chalk.red('\n🚫 NOT PRODUCTION READY — Fix all FAIL items before shipping.\n'));
    process.exit(1);
  } else if (warned > 0) {
    console.log(chalk.yellow('\n⚠️  CONDITIONALLY READY — Review WARN items. Ship with caution.\n'));
    process.exit(0);
  } else {
    console.log(chalk.green('\n🚀 PRODUCTION READY — All checks passed!\n'));
    process.exit(0);
  }
}

program.parse(process.argv);
const opts = program.opts();

const input: ChecklistInput = {
  featureName: opts.name,
  modelProvider: opts.provider,
  modelName: opts.model,
  callsPerDay: opts.calls,
  avgLatencyMs: opts.latency,
  hasFallback: opts.fallback,
  fallbackStrategy: opts.fallbackStrategy,
  outputType: opts.outputType || 'text',
  isDeterministic: opts.deterministic,
  timeoutMs: opts.timeout,
  retryPolicy: opts.retry,
};

runChecks(input, opts.quick);
