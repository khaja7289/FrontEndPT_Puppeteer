---
name: convert-puppeteer-perf
description: Convert a raw Chrome DevTools Recorder Puppeteer script into an execution-ready frontend performance test in this framework.
---

# Convert Puppeteer Recorder Script to Execution-Ready Performance Test

Use this skill whenever the user provides a raw Puppeteer script (from Chrome DevTools Recorder or pasted in chat) and asks to make it execution-ready for frontend performance testing.

## Workflow

1. **Save the raw recording**
   - Save the user's raw Puppeteer script under `recordings/<flow-name>.recorder.js`.

2. **Run the base converter CLI**
   - Execute:
     ```bash
     npm run convert -- recordings/<flow-name>.recorder.js --name <flow-name>
     ```
   - This generates `tests/<flow-name>.perf.js`.

3. **Refine the generated `.perf.js` test for reliability & accuracy**
   - **Meaningful step names**: Rename generic steps (`Step 2: Click element`) into clear business transactions (e.g., `Navigate to Login Page`, `Submit Credentials`, `Wait for Dashboard`).
   - **Parameterize secrets & URLs**: Replace hardcoded URLs with `` `${ctx.config.baseUrl}/...` `` and replace hardcoded usernames/passwords with `ctx.config.username` and `ctx.config.password` (from `.env`).
   - **Remove redundant `setViewport` steps** if the framework's default viewport (`1366x768`) is sufficient, or keep it outside `ctx.step` so it doesn't skew step timings.
   - **Add smart waits for SPA/async transitions**: After clicks or form submissions that trigger API calls or route changes, ensure the page has settled (e.g., `await page.waitForSelector(...)` or `await page.waitForNetworkIdle({ idleTime: 500, timeout: 10000 })`) inside the step so the step duration reflects the real user-perceived completion time.
   - **Configure budgets** (optional per-test overrides): Add a `budgets` object in `module.exports` if the flow has stricter or looser thresholds than `config/perf.config.js`.

4. **Verify execution**
   - Run a quick 1-iteration smoke test:
     ```bash
     npm run test:perf -- <flow-name> --iterations 1 --headless true
     ```
   - Confirm the HTML & JSON reports are generated in `reports/` and check for any selector or timeout issues.
