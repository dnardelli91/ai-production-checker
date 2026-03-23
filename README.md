# AI Production Readiness Checker

**CLI tool to evaluate if an AI feature is safe to ship before it hits production.**

Built for PMs and developers shipping AI-powered features. Checks for silent failures, latency regressions, cost overruns, and missing fallbacks — the failure modes that cost real money (see: Walmart ChatGPT checkout dropping conversion 3×).

---

## Why

AI features fail **silently**. Unlike a server crash (you know), an AI degradation slowly bleeds conversion, trust, and revenue until someone notices.

This tool runs a **5-point production readiness checklist** so you catch issues before users do.

---

## Install

```bash
npm install -g ai-production-checker
```

Or use without installing:

```bash
npx ai-production-checker --help
```

---

## Quick Start

```bash
ai-check \
  --name "Product Description Generator" \
  --provider openai \
  --model gpt-4o \
  --calls 10000 \
  --latency 800 \
  --fallback \
  --fallback-strategy "static fallback message" \
  --output-type text
```

---

## 5 Checklist Items

| # | Check | What it validates |
|---|-------|-------------------|
| 1 | **Output Consistency** | Same input → same output (determinism, temperature, sampling) |
| 2 | **Latency Simulation** | P50/P99 end-to-end latency vs. SLA thresholds |
| 3 | **Cost Estimation** | Daily/monthly cost based on call volume and model pricing |
| 4 | **Failure Mode Analysis** | API timeouts, rate limits, invalid outputs, retry policies |
| 5 | **Fallback Verification** | Fallback strategy defined and appropriate for failure severity |

---

## All Options

| Flag | Required | Description |
|------|----------|-------------|
| `-n, --name` | ✅ | Feature name (shown in output) |
| `-p, --provider` | ✅ | Model provider: `openai`, `anthropic`, `google`, `custom` |
| `-m, --model` | ✅ | Model name: `gpt-4o`, `claude-3-sonnet`, `gemini-1.5-pro`, etc. |
| `-c, --calls` | ✅ | Estimated calls per day |
| `-l, --latency` | ✅ | Average model latency in ms |
| `--fallback` | | Flag: has a fallback strategy |
| `--fallback-strategy` | | Fallback strategy description (static, rule-based, human handoff, cache, etc.) |
| `--output-type` | | Output type: `text` (default), `json`, `structured` |
| `--deterministic` | | Flag: output is deterministic (same input = same output) |
| `--timeout` | | API timeout in ms |
| `--retry` | | Retry policy description |
| `--json` | | Output results as JSON |
| `--quick` | | Run only critical checks (consistency, failure, fallback) |
| `-h, --help` | | Show help |
| `-v, --version` | | Show version |

---

## Usage Examples

### Example 1: Checkout AI Assistant (high stakes)

```bash
ai-check \
  --name "AI Checkout Assistant" \
  --provider anthropic \
  --model claude-3-5-sonnet \
  --calls 50000 \
  --latency 1200 \
  --fallback \
  --fallback-strategy "human handoff to support" \
  --output-type structured \
  --timeout 3000 \
  --retry "exponential backoff, 3 retries"
```

> ⚠️ **Expected:** FAIL or WARN — latency and fallback need scrutiny for checkout flows.

### Example 2: Blog Summarization (low stakes)

```bash
ai-check \
  --name "Article Summarizer" \
  --provider openai \
  --model gpt-4o-mini \
  --calls 2000 \
  --latency 600 \
  --fallback \
  --fallback-strategy "cached previous summary" \
  --output-type text
```

> ✅ **Expected:** PASS — low cost, acceptable latency, fallback present.

### Example 3: Quick pre-commit check

```bash
ai-check \
  --name "Email Auto-Responder" \
  --provider google \
  --model gemini-1.5-flash \
  --calls 5000 \
  --latency 400 \
  --quick
```

> ⚡ Runs only the 3 most critical checks in <1s.

---

## Exit Codes

| Code | Meaning |
|------|---------|
| `0` | Production ready or conditionally ready (warnings only) |
| `1` | Not production ready — fix failures before shipping |

---

## Workflow Integration

### Pre-commit / CI

```yaml
# .github/workflows/ai-readiness.yml
- name: AI Production Readiness Check
  run: |
    npx ai-production-checker \
      --name "Feature: ${{ github.event.pull_request.title }}" \
      --provider openai \
      --model gpt-4o-mini \
      --calls 1000 \
      --latency 500 \
      --quick
```

### Pre-launch checklist

Add to your launch doc:

- [ ] Run `ai-check` — all items pass or reviewed
- [ ] Fallback is tested (simulate API failure)
- [ ] Latency is within SLA for the use case
- [ ] Cost is approved for projected volume

---

## Supported Models & Pricing

Default pricing estimates (USD per 1M tokens, input+output):

| Provider | Model | Est. $/1M tokens |
|----------|-------|-----------------|
| OpenAI | gpt-4o | ~$15 + $60 |
| OpenAI | gpt-4o-mini | ~$0.75 + $3 |
| Anthropic | claude-3-5-sonnet | ~$3 + $15 |
| Anthropic | claude-3-haiku | ~$0.25 + $1.25 |
| Google | gemini-1.5-pro | ~$3.5 + $10.5 |
| Google | gemini-1.5-flash | ~$0.075 + $0.30 |
| Custom | custom | ~$5 + $20 (adjust) |

> 💡 Pricing is approximate. Check provider docs for current rates.

---

## Development

```bash
# Clone
git clone https://github.com/your-org/ai-production-checker.git
cd ai-production-checker

# Install
npm install

# Build
npm run build

# Run locally
./dist/index.js --help
# or
npm run dev -- --help
```

---

## License

MIT
