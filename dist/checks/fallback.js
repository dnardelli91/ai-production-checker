"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fallbackCheck = void 0;
/**
 * Verifies fallback strategy is defined and appropriate.
 */
exports.fallbackCheck = {
    id: 'fallback',
    name: 'Fallback Verification',
    description: 'Checks that a fallback plan exists for when the AI feature fails.',
    async run(input) {
        const details = [];
        let score = 100;
        if (!input.hasFallback) {
            score = 0;
            details.push('🔴 NO FALLBACK DEFINED — AI failure = hard failure for users');
            details.push('  Recommended fallbacks:');
            details.push('  • Static response (pre-written answer for known queries)');
            details.push('  • Rule-based alternative (keyword matching, simple heuristics)');
            details.push('  • Human handoff (queue for support)');
            details.push('  • Cached response (serve previous result if semantically similar)');
            details.push('  • Simpler model fallback (switch to faster/cheaper model)');
            details.push('');
            details.push('⚠️  Walmart case: ChatGPT checkout failures silently dropped transactions.');
            details.push('   Without fallback, silent failures directly impact revenue.');
            return {
                name: this.name,
                status: 'fail',
                message: 'No fallback strategy defined. This is a production risk.',
                details,
            };
        }
        details.push(`✅ Fallback defined: ${input.fallbackStrategy || 'generic fallback present'}`);
        const knownStrategies = {
            static: ['pre-written responses', 'FAQ database', 'default message'],
            rulebased: ['keyword matching', 'decision tree', 'regex routing'],
            human: ['support queue', 'live chat', 'email handoff'],
            cache: ['semantic cache', 'previous response', 'result store'],
            model: ['simpler model', 'fast model fallback', 'local model'],
        };
        const strategyKey = (input.fallbackStrategy || '').toLowerCase();
        for (const [key, examples] of Object.entries(knownStrategies)) {
            if (strategyKey.includes(key)) {
                details.push(`  → Recognized as: ${examples.join(', ')}`);
                break;
            }
        }
        if (strategyKey.includes('static') || strategyKey.includes('cached')) {
            score = 80;
            details.push('⚠️  Static/cached responses may feel disengaged — test fallback UX.');
        }
        else if (strategyKey.includes('human')) {
            score = 70;
            details.push('⚠️  Human handoff adds latency — ensure SLA for queue time.');
        }
        else if (strategyKey.includes('rule') || strategyKey.includes('model')) {
            score = 90;
            details.push('✅ Fallback strategy is active/functional — good approach.');
        }
        details.push('');
        details.push('💡 Also consider:');
        details.push('  • Graceful degradation (show partial result + warning)');
        details.push('  • Circuit breaker (stop calling AI after X failures in a row)');
        details.push('  • User-facing error message (never show raw API errors)');
        return {
            name: this.name,
            status: score >= 80 ? 'pass' : 'warn',
            message: `Fallback strategy present and scored ${score}/100.`,
            details,
        };
    },
};
