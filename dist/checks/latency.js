"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.latencyCheck = void 0;
/**
 * Simulates latency expectations and flags SLA risks.
 */
exports.latencyCheck = {
    id: 'latency',
    name: 'Latency Simulation',
    description: 'Estimates end-to-end latency and flags SLA violations.',
    async run(input) {
        const details = [];
        const networkOverheadMs = 80; // avg network round-trip
        const processingOverheadMs = 20; // JSON parsing, retries, etc.
        const estimatedP50 = input.avgLatencyMs + networkOverheadMs + processingOverheadMs;
        const estimatedP99 = Math.round(estimatedP50 * 2.5); // rough P99 estimate
        details.push(`Reported model latency: ~${input.avgLatencyMs}ms`);
        details.push(`Estimated P50 (e2e): ~${estimatedP50}ms`);
        details.push(`Estimated P99 (e2e): ~${estimatedP99}ms`);
        const slaThresholds = {
            critical: 500, // ms — checkout, auth
            normal: 2000, // ms — content generation
            relaxed: 5000, // ms — summarization, batch
        };
        let status = 'pass';
        let message = 'Latency within acceptable range.';
        if (estimatedP99 > 5000) {
            status = 'fail';
            message = `P99 latency (${estimatedP99}ms) exceeds 5s threshold — users will likely drop off.`;
            details.push('⚠️  RECOMMENDATION: Implement streaming or async processing for latency-critical paths.');
        }
        else if (estimatedP99 > 2000) {
            status = 'warn';
            message = `P99 latency (${estimatedP99}ms) exceeds 2s — acceptable for non-critical flows only.`;
            details.push('⚠️  RECOMMENDATION: Consider async UX (show loading state) or streaming response.');
        }
        else if (estimatedP50 > 500) {
            status = 'warn';
            message = `P50 latency (${estimatedP50}ms) is elevated — may impact UX on slower connections.`;
            details.push('💡 Consider adding streaming to improve perceived latency.');
        }
        else {
            details.push('✅ Latency profile looks healthy for sync operations.');
        }
        return { name: this.name, status, message, details };
    },
};
