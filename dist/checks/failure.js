"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.failureModeCheck = void 0;
/**
 * Analyzes failure modes: API errors, rate limits, timeouts, invalid outputs.
 */
exports.failureModeCheck = {
    id: 'failure',
    name: 'Failure Mode Analysis',
    description: 'Identifies what can go wrong and whether failure handling exists.',
    async run(input) {
        const details = [];
        let score = 100;
        const failureModes = [
            {
                name: 'API Timeout',
                risk: input.timeoutMs && input.timeoutMs < 3000 ? 'HIGH' : 'LOW',
                detail: input.timeoutMs
                    ? `Timeout set to ${input.timeoutMs}ms — ${input.timeoutMs < 3000 ? 'risky for complex queries' : 'adequate'}`
                    : 'No explicit timeout set — default may be too long or undefined',
            },
            {
                name: 'Rate Limiting',
                risk: input.callsPerDay > 100000 ? 'HIGH' : input.callsPerDay > 10000 ? 'MEDIUM' : 'LOW',
                detail: `${input.callsPerDay.toLocaleString()} calls/day — consider rate limiting and backoff strategy.`,
            },
            {
                name: 'Invalid/Malformed Output',
                risk: input.outputType !== 'text' ? 'HIGH' : 'LOW',
                detail: input.outputType !== 'text'
                    ? `Output type is '${input.outputType}' — requires validation layer to catch malformed responses`
                    : 'Text output is low-risk for schema violations',
            },
            {
                name: 'Provider Outage',
                risk: 'MEDIUM',
                detail: 'Single provider = single point of failure. Multi-provider fallback reduces risk.',
            },
            {
                name: 'Retry Storm',
                risk: input.retryPolicy ? 'LOW' : 'HIGH',
                detail: input.retryPolicy
                    ? `Retry policy: ${input.retryPolicy} — defined`
                    : 'No retry policy defined — failed calls are silently dropped',
            },
        ];
        for (const fm of failureModes) {
            const icon = fm.risk === 'HIGH' ? '🔴' : fm.risk === 'MEDIUM' ? '🟡' : '🟢';
            details.push(`${icon} ${fm.name}: ${fm.risk} risk — ${fm.detail}`);
            if (fm.risk === 'HIGH')
                score -= 20;
            else if (fm.risk === 'MEDIUM')
                score -= 10;
        }
        let status = 'pass';
        if (score < 40)
            status = 'fail';
        else if (score < 70)
            status = 'warn';
        const statusMessages = {
            pass: `Failure handling looks adequate (score: ${score}/100).`,
            warn: `${details.length - 2} failure modes need attention (score: ${score}/100).`,
            fail: `Critical failure modes unaddressed (score: ${score}/100). Do NOT ship without fixes.`,
        };
        return {
            name: this.name,
            status,
            message: statusMessages[status],
            details,
        };
    },
};
