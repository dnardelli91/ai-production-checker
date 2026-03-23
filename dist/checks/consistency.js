"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.consistencyCheck = void 0;
/**
 * Checks output determinism: same input → same output.
 * Issues: sampling randomness, temperature > 0, non-deterministic models.
 */
exports.consistencyCheck = {
    id: 'consistency',
    name: 'Output Consistency Check',
    description: 'Evaluates whether identical inputs produce consistent outputs (determinism).',
    async run(input) {
        const issues = [];
        let score = 100;
        if (!input.isDeterministic) {
            issues.push('Model/feature is NOT deterministic — same input may yield different outputs');
            score -= 60;
        }
        // Check if provider is known to have non-deterministic defaults
        const nonDeterministicProviders = ['openai', 'anthropic', 'google'];
        if (nonDeterministicProviders.includes(input.modelProvider.toLowerCase())) {
            issues.push(`${input.modelProvider} models have stochastic sampling by default`);
            issues.push('  → Set temperature=0 or use seed parameter if supported');
            score -= 20;
        }
        if (issues.length === 0) {
            return {
                name: this.name,
                status: 'pass',
                message: 'Output is likely deterministic or controlled.',
                details: ['Same input should produce consistent output with current settings.'],
            };
        }
        if (score >= 60) {
            return {
                name: this.name,
                status: 'warn',
                message: `Consistency concerns detected (score: ${score}/100)`,
                details: issues,
            };
        }
        return {
            name: this.name,
            status: 'fail',
            message: `High risk of inconsistent outputs (score: ${score}/100)`,
            details: issues,
        };
    },
};
