#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const chalk_1 = __importDefault(require("chalk"));
const commander_1 = require("commander");
const consistency_1 = require("./checks/consistency");
const latency_1 = require("./checks/latency");
const cost_1 = require("./checks/cost");
const failure_1 = require("./checks/failure");
const fallback_1 = require("./checks/fallback");
const program = new commander_1.Command();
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
const CHECKS = [consistency_1.consistencyCheck, latency_1.latencyCheck, cost_1.costCheck, failure_1.failureModeCheck, fallback_1.fallbackCheck];
function statusIcon(s) {
    switch (s) {
        case 'pass': return chalk_1.default.green('✅ PASS');
        case 'warn': return chalk_1.default.yellow('⚠️  WARN');
        case 'fail': return chalk_1.default.red('❌ FAIL');
        case 'skip': return chalk_1.default.gray('⏭️  SKIP');
        default: return s;
    }
}
async function runChecks(input, quick = false) {
    const checks = quick ? CHECKS.filter(c => ['consistency', 'failure', 'fallback'].includes(c.id)) : CHECKS;
    console.log(chalk_1.default.bold(`\n🔍 Running ${checks.length} checks for: ${input.featureName}\n`));
    console.log(chalk_1.default.dim('─'.repeat(60)));
    const results = [];
    for (const check of checks) {
        const result = await check.run(input);
        results.push(result);
        console.log(`\n${statusIcon(result.status)} ${chalk_1.default.bold(result.name)}`);
        console.log(`   ${result.message}`);
        if (result.details && result.details.length > 0) {
            for (const d of result.details) {
                console.log(`   ${chalk_1.default.dim(d)}`);
            }
        }
        console.log(chalk_1.default.dim('─'.repeat(60)));
    }
    // Summary
    const passed = results.filter(r => r.status === 'pass').length;
    const warned = results.filter(r => r.status === 'warn').length;
    const failed = results.filter(r => r.status === 'fail').length;
    console.log(chalk_1.default.bold('\n📊 SUMMARY'));
    console.log(`   ${chalk_1.default.green('✅ Pass:')} ${passed}`);
    console.log(`   ${chalk_1.default.yellow('⚠️  Warn:')} ${warned}`);
    console.log(`   ${chalk_1.default.red('❌ Fail:')} ${failed}`);
    if (failed > 0) {
        console.log(chalk_1.default.red('\n🚫 NOT PRODUCTION READY — Fix all FAIL items before shipping.\n'));
        process.exit(1);
    }
    else if (warned > 0) {
        console.log(chalk_1.default.yellow('\n⚠️  CONDITIONALLY READY — Review WARN items. Ship with caution.\n'));
        process.exit(0);
    }
    else {
        console.log(chalk_1.default.green('\n🚀 PRODUCTION READY — All checks passed!\n'));
        process.exit(0);
    }
}
program.parse(process.argv);
const opts = program.opts();
const input = {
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
