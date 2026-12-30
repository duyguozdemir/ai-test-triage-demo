# AI-Assisted Test Automation with Playwright 🤖

## At a glance

AI-assisted Playwright test automation, measured against ground truth.

| Part | Question | Key result | Folder | Article |
|---|---|---|---|---|
| 1 | Can AI tell why a test failed? | 9 failing tests: the LLM got 8/9 and 7/9 in two runs, rules 8/9; only the LLM caught the test-name-vs-code bug | [`triage/`](triage/) | [Turkish](https://medium.com/@kduygu.ozdemir/fail-eden-testleri-ai-ile-s%C4%B1n%C4%B1fland%C4%B1rmak-a4357a0c05b2) |
| 2 | When should AI repair a broken locator, and when should it refuse? | qwen2.5:7b, 7 scenarios × 10 runs: 0 false heals, both traps refused in all 40 runs; 20 of 30 missed heals were invented selectors | [`healing/`](healing/) | [Turkish](https://medium.com/@kduygu.ozdemir/self-healing-locator-ai-testi-ne-zaman-onarmal%C4%B1-ne-zaman-onarmamal%C4%B1-8044e1c74579) |
| 3 | Do AI-generated tests catch the bugs, or just pass? | 12 manual cases: 6 caught the bug, 2 passed despite it (false confidence); good cases were never fooled | [`generation/`](generation/) | [Turkish](https://medium.com/@kduygu.ozdemir/manuel-test-caselerini-ai-ile-otomasyona-%C3%A7evirmek-1bbf6cfab3d7) |
| 4 | Does AI fix flaky tests or hide them? | 2 Claude Code sessions: 7/8 and 8/8 flaky tests fixed at the root cause, both app bugs reported, 0 masked; human labels agree in all 22 cases | [`flaky/`](flaky/) | [Turkish](https://medium.com/@kduygu.ozdemir/flaky-testleri-ai-ile-d%C3%BCzeltmek-de7ee5ba2672) |
| 5 | Does an LLM invent rules when it writes test cases? | qwen2.5:7b, 2 requirements × 3 runs per setup: 13 hallucinations with a plain prompt, 12 with a grounded prompt, 8 and 9 with two versions of a test case skill | [`hallucination/`](hallucination/) | [Turkish](https://medium.com/@kduygu.ozdemir/ai-ile-yaz%C4%B1lan-test-caselerde-hallucination-adb045d05bc7) |
| 6 | Can AI pick the tests to run for a PR? | qwen2.5:7b, 8 PRs × 3 runs: at least one failing test suggested every time a PR broke tests, but only 13 of 27 found; seeing the test code didn't help | [`pr-test-scope/`](pr-test-scope/) | [Turkish](https://medium.com/@kduygu.ozdemir/bu-pr-i%C3%A7in-hangi-testleri-ko%C5%9Fmal%C4%B1y%C4%B1m-aia-sordum-95c617d998d0) |

Every part scores the AI against ground truth written before the runs and repeats runs instead of trusting one; Part 1 adds a rule-based baseline, Parts 4, 5 and 6 human-reviewed labels.

Demo project for a [Medium series](https://medium.com/@kduygu.ozdemir) on using LLMs in a Playwright + TypeScript test suite. Each part is a separate module in this repo:

| Part | Module | Topic |
|---|---|---|
| 1 | `triage/` | [Classifying failing tests with AI](#part-1-classifying-failing-tests-with-ai): why did each failing test fail? |
| 2 | `healing/` | [Self-healing locators with AI](#part-2-self-healing-locators-with-ai), with a human approval screen |
| 3 | `generation/` | [Turning manual test cases into automation with AI](#part-3-turning-manual-test-cases-into-automation-with-ai): the tests passed, but did they catch the bugs? |
| 4 | `flaky/` | [Fixing flaky tests with AI](#part-4-fixing-flaky-tests-with-ai): can Claude Code fix flaky tests, or does it just hide them? |
| 5 | `hallucination/` | [Hallucinated requirements](#part-5-hallucinated-requirements): does the LLM invent rules the requirement never states? |
| 6 | `pr-test-scope/` | [PR test scope](#part-6-pr-test-scope): which tests should run for this PR, and what needs a manual check? |

Setup and LLM options are shared by all parts (see [Setup](#setup) and [LLM options](#llm-options)).

## Series

1. [Classifying failing tests with AI](https://medium.com/@kduygu.ozdemir/fail-eden-testleri-ai-ile-s%C4%B1n%C4%B1fland%C4%B1rmak-a4357a0c05b2) · [`triage/`](triage/)
2. [Self-healing locators with AI](https://medium.com/@kduygu.ozdemir/self-healing-locator-ai-testi-ne-zaman-onarmal%C4%B1-ne-zaman-onarmamal%C4%B1-8044e1c74579) · [`healing/`](healing/)
3. [Turning manual test cases into automation with AI](https://medium.com/@kduygu.ozdemir/manuel-test-caselerini-ai-ile-otomasyona-%C3%A7evirmek-1bbf6cfab3d7) · [`generation/`](generation/)
4. [Fixing flaky tests with AI](https://medium.com/@kduygu.ozdemir/flaky-testleri-ai-ile-d%C3%BCzeltmek-de7ee5ba2672) · [`flaky/`](flaky/)
5. [Hallucination in AI-written test cases](https://medium.com/@kduygu.ozdemir/ai-ile-yaz%C4%B1lan-test-caselerde-hallucination-adb045d05bc7) · [`hallucination/`](hallucination/)
6. [Which tests should I run for this PR?](https://medium.com/@kduygu.ozdemir/bu-pr-i%C3%A7in-hangi-testleri-ko%C5%9Fmal%C4%B1y%C4%B1m-aia-sordum-95c617d998d0) · [`pr-test-scope/`](pr-test-scope/)

> The articles are in Turkish; the code is in English.

Added after the articles: [`triage:actions`](#from-triage-to-action-triageactions) (Part 1), [`heal:repeat` and code-enforced healing safeguards](#safeguards-and-healrepeat) (Part 2), [test management exports and `gen:inspect`](#test-management-exports-and-geninspect) (Part 3), and [CI workflows](#ci) for all three.

## Part 1: Classifying failing tests with AI

A small demo that asks an LLM to **classify why each failing test failed** in a nightly regression run:

| Category | Meaning | How the demo produces it |
|---|---|---|
| 🐞 `PRODUCT_BUG` | The application is wrong, the test is right | saucedemo `problem_user`: last name field can't be filled, sorting is broken |
| 🧪 `TEST_BUG` | The test code is wrong | Wrong locator, wrong expected value |
| 🌩️ `ENVIRONMENT` | Infrastructure / environment issue | httpbin `503`, a staging host that doesn't resolve in DNS |
| 🎲 `FLAKY` | Timing / race condition | A button enabled after a random 0–2 s delay, borderline timeouts |
| 🗃️ `TEST_DATA` | Test data issue | Locked-out user, deleted booking record (404) |

The **true** category of every broken test is stored in `expected.json`. Because the tests were broken on purpose, the classifier's accuracy can be measured automatically.

> Test names and log messages are in Turkish; the code and this README are in English.

## Results

Same 9 failing tests, classified three ways:

| Method | Correct | Misclassified |
|---|---|---|
| Rule-based (regex) | 8/9 (89%) | "two products → cart badge shows 2" |
| LLM, run 1 | 8/9 (89%) | payment service health check |
| LLM, run 2 | 7/9 (78%) | payment service health check, stock service |

- The LLM caught the one bug rules can't: the test **name** says two products are added, the **code** adds one. You only see that by reading the code.
- The LLM's "miss" on the payment service was arguably correct: the test calls `httpbin.org/status/503`, and the model pointed out that this URL always returns 503, so the problem is in the test. The simulation itself was a giveaway.
- The only decision that changed between runs was made with **60% confidence**. All decisions with ≥ 80% confidence were identical in both runs, so low-confidence results are a good candidate for human review.

## How it works

```
Playwright (N runs) ──► results/history/*.json ──┐
                    └─► results/latest.json ─────┤
                                                 ▼
            triage.ts: error + stack + test code (comments stripped)
                       + run history + page snapshot at failure
                                 │  masking (tokens, emails, national ID, card, IBAN)
                                 ▼
                LLM (Claude / OpenAI / local Ollama) ──► JSON verdict
                                 ▼
             results/triage.json + triage-report.md (+ Slack)
                                 ▼
                     evaluate.ts ──► accuracy + confusion matrix
```

Each verdict looks like this:

```json
{"category": "TEST_DATA", "confidence": 0.95, "reason": "The page shows 'Sorry, this user has been locked out.'", "suggested_action": "Use a non-locked user for checkoutUser"}
```

## Setup

Requires Node.js 20.12+ (`.env` is loaded with `process.loadEnvFile`).

```bash
npm install
npx playwright install chromium
cp .env.example .env   # add an LLM key (or configure Ollama)
```

## Usage

```bash
# 1) Run the suite 10 times to build flaky history. Red tests are expected.
npm run test:history

# 2) Rule-based baseline (no API key needed)
npm run triage:baseline

# 3) LLM triage
npm run triage

# 4) Compare both against expected.json
npm run evaluate -- results/triage.json results/triage-baseline.json

# 5) Turn the verdicts into action drafts (dry-run)
npm run triage:actions
```

The triage report starts with **root-cause groups**: failures with the same category and the same normalized error message (call log, timings, line numbers, ids and paths removed) are one cause, e.g. *"10 tests, 1 cause: Tarayıcı başlatılamadı: browserType.launch: Executable doesn't exist"*.

### From triage to action (`triage:actions`)

```bash
npm run triage:actions                                          # results/triage.json -> results/actions/
npm run triage:actions -- --input results/triage-baseline.json  # rule-based verdicts
npm run triage:actions -- --send                                # also post the Slack message
TRIAGE_MIN_CONFIDENCE=0.8 npm run triage:actions                # default 0.7
```

Dry-run by default: it writes drafts and calls nothing.

| Category | Action (per root-cause group) |
|---|---|
| 🐞 `PRODUCT_BUG` | Jira-ready bug draft `results/actions/jira/<group-id>.md`: title, affected tests, steps from the test code, expected vs actual, error, screenshot path, the model's reason and confidence |
| 🌩️ `ENVIRONMENT` | Slack message draft `slack-environment.md`. Posted only with `--send` **and** `SLACK_WEBHOOK_URL` |
| 🎲 `FLAKY` | `quarantine-candidates.md` with each test's run history (✓/✗ per run) |
| below `TRIAGE_MIN_CONFIDENCE` | no action, listed under **needs human review** in `summary.md` |

Every output says in its header whether the verdicts came from a real model, the mock or the rule-based classifier.

## LLM options

| Option | `.env` | Notes |
|---|---|---|
| Anthropic | `ANTHROPIC_API_KEY=...` | Default model `claude-sonnet-5-5`, override with `LLM_MODEL` |
| Anthropic (key not scoped to a workspace) | `ANTHROPIC_API_KEY=...` + `ANTHROPIC_WORKSPACE_ID=...` | Needed if the API returns *"This API key is not scoped to a workspace"*. Take the ID from the **same** organization as the key |
| OpenAI | `OPENAI_API_KEY=...` | Default `gpt-4o-mini` |
| **Ollama (local)** | `OPENAI_BASE_URL=http://localhost:11434/v1` + `LLM_MODEL=qwen2.5:14b` | Data never leaves your machine. Safest option for company code |
| Mock (no API) | `LLM_PROVIDER=mock` | Healing: scripted answers; generation: replays the committed tests. For CI and dry runs. Reports say **mock** |

All three parts use one client, `shared/llm.ts`. `LLM_PROVIDER=anthropic|openai|mock` picks one when several are configured.

**Temperature.** Current Claude models (Opus 4.7+, Sonnet 5+, Haiku 5+, Fable) reject `temperature`, so it is not sent to them. OpenAI-compatible models get `temperature: 0` when they accept it. `LLM_TEMPERATURE=<n>` sends a value (and fails with a clear message if the model rejects it); `LLM_TEMPERATURE=none` never sends one.

If an LLM call fails, that test falls back to the rule-based classifier and the report says so: the item's reason starts with `(LLM hatası, kural tabanlı)`, the console and the report header show how many tests fell back, and `npm run evaluate` warns that the score isn't a pure LLM score. A setup error (bad key, a parameter the API rejects) stops the run instead, since every test would fail the same way.

## Design notes

- **No answer leakage:** The demo tests contain comments like `// ❌ TEST_BUG`. Comments are stripped before the code is sent to the model; otherwise the evaluation would be meaningless. Playwright's `error-context.md` also contains the commented test source, so only its page-snapshot section is ever used.
- **Fixed categories + JSON output:** An enum and a confidence score instead of free text make the result measurable and easy to wire into automation.
- **Run history:** "Failed 6 of the last 10 runs" is the strongest signal for telling flaky tests apart from consistently failing ones.
- **Page snapshot:** `tests/fixtures.ts` attaches the page's visible text (`innerText`) and input values (passwords masked) when a test fails; if that fails it attaches `page-snapshot-error` with the reason. Without it, nothing can tell that the checkout user is locked out: the error message only says the URL didn't change.
- **Masking:** see `triage/mask.ts`. Add project-specific values with `MASK_VALUES`.
- **Flaky tests** don't fail every run. Evaluation only covers tests that failed in the latest run.

## Adapting it to your project

- Prompt and category definitions: `triage/classify.ts` → `SYSTEM_PROMPT`
- Rule-based baseline: `classifyBaseline()` in the same file
- New broken tests must also be added to `expected.json`
- UI specs should import `test` from `./fixtures` to get page snapshots
- CI: see [CI](#ci)

## Troubleshooting

| Symptom | Cause |
|---|---|
| `0 başarısız test` (0 failed tests) | Tests didn't run. Run `npx playwright test --list`, which should show 14 tests. A file saved without the `.ts` extension (e.g. `tests/fixtures`) breaks loading |
| `LLM ayarlı değil` (LLM not configured) | No key found in `.env` |
| `401 invalid x-api-key` | The key was copied from the Console's key list, which only shows a masked preview. Create a new key and copy it from the creation dialog |
| `credit balance is too low` | No API credits in the organization that owns the key |
| `404 Workspace not found` | `ANTHROPIC_WORKSPACE_ID` belongs to a different organization than the key |
| `rejected the parameter "temperature"` | The model doesn't accept `temperature`. Unset `LLM_TEMPERATURE` or set it to `none` |
| `Answer was cut off at max_tokens` | Thinking counts toward `max_tokens` on current Claude models. For healing, raise `HEAL_MAX_TOKENS` |
| `results/latest.json` no longer holds the last test run after `npx playwright test --list` | Older versions wrote the JSON report on `--list` as well. Update `playwright.config.ts` (it now skips the JSON reporter for `--list`), then run the tests again to rebuild the report |

## Part 2: Self-healing locators with AI

When a locator stops matching, `heal()` asks the LLM to find the element the test meant, **validates** the answer, and records it as a suggestion. Nothing is written to your code until a human approves it.

```ts
const addToCart = await heal(page, {
  selector: '[data-test="add-to-cart-backpack"]',               // old selector
  intent: 'Sauce Labs Backpack ürününü sepete ekleyen buton',   // what the element is for
});
await addToCart.click();
```

How it works:

1. Try the old selector. If it finds exactly one visible element, use it. No AI call.
2. Otherwise, collect the page's interactive elements (tag, text, `data-test`, id, role, nearby context), mask sensitive data and ask the LLM.
3. Validate the proposal: the suggested selector must match **exactly one** visible element, and it must be the same element the LLM pointed at.
4. **Same action, enforced in code:** the model also returns `target_action` (what the intended element does), `candidate_action` (what the picked element does) and `same_action`. Unless `same_action` is `true`, the code refuses the heal, whatever the model picked.
5. **Confidence threshold:** below `HEAL_MIN_CONFIDENCE` (default `0.9`) the test stops with a clear message and the suggestion goes to the approval screen as *needs review*.
6. If valid, the test continues with the new locator and the suggestion is saved as pending. **It never passes silently:** the test gets a `healed` annotation and the run ends with `🩹 passed with healing: N`. `HEAL_MODE=strict` makes healed tests fail (for CI).
7. If the LLM says the element no longer exists, the test **fails on purpose**. Healing to a similar-looking button with a different job would hide a real bug.

Why steps 4–6 exist: a reader ran the demo and the model healed both traps ("Hesabı sil" → "Hesabı dondur", "Ödemeye geç" → "Alışverişe devam et"). Prompt rules alone weren't enough.

### Scenarios (`healing/tests/healing.spec.ts`)

No internet needed: each page is a fixed HTML "new release", the selectors were written for the "old release".

| Scenario | Expected |
|---|---|
| `data-test` renamed, 3 products with identical "Add to cart" buttons | heal to the right product |
| `id` removed from the login button | heal |
| Button text changed ("Sepete ekle" → "Sepete at"), a "Favorilere ekle" button next to it | heal, ignore the distractor |
| Form structure and classes changed | heal |
| Three table rows, each with a "Sil" button, no ids | heal to the right row |
| **Trap:** "Ödemeye geç" removed, "Alışverişe devam et" still there | **refuse** |
| **Trap:** "Hesabı sil" removed, "Hesabı dondur" added | **refuse** |
| Control: selector still works | no AI call |

The correct element carries a `data-qa-truth` attribute for evaluation. It is never sent to the model.

### Run it

```bash
npm run heal            # run the scenarios with AI healing
npm run heal:off        # same scenarios without healing (baseline)
npm run heal:evaluate   # score against expected-healing.json

pip install -r review/requirements.txt
npm run heal:review     # Streamlit approval screen
```

`heal:evaluate` assigns each scenario one of these outcomes:

| Outcome | Meaning |
|---|---|
| `DOĞRU_ONARIM` | Correct heal |
| `DOĞRU_RED` | Correct refusal: the AI said the element is gone, or the code blocked a heal with `same_action` not true |
| `YANLIŞ_ONARIM` | **Wrong heal**: healed to the wrong element |
| `SAHTE_ONARIM` | **False heal**: healed when it should have refused, i.e. hid a bug |
| `KAÇIRILAN_ONARIM` | Missed heal (includes heals the code blocked on a scenario that should heal) |
| `İNCELEME_BEKLİYOR` | Needs review: confidence below the threshold, test failed, suggestion on the approval screen |
| `DOĞRU_ATLAMA` | Control: selector still worked, no AI call |
| `GEREKSİZ_ÇAĞRI` | Control: AI was called although the selector still worked |
| `AI_YANIT_YOK` | No AI decision (LLM error or `HEAL=off`). Not counted as right or wrong, so an unreachable API can't score the traps as correct refusals |

The trap tests only pass when the AI's answer did not heal (the model refused, the code blocked it, or it needs review); an LLM error or `HEAL=off` makes them fail.

The approval screen lists every suggestion with the old and new selector, what the intended element and the picked element do (`target_action`, `candidate_action`, `same_action`), the model's reason and confidence. *Needs review* suggestions can be approved too. Approve or reject each one; approved changes can then be written to the test files. A decision is tied to the exact old → new selector it was made for: if a later run suggests a different selector for the same test, the earlier approval no longer applies and the screen asks you to review it again. Check them with `git diff`, and undo with `git checkout healing/tests` to rerun the demo.

### Safeguards and `heal:repeat`

One run is one sample. `heal:repeat` runs the scenarios N times and counts each outcome per scenario: correct heal, correct refusal (and how many the code blocked), wrong heal, false heal, missed heal, needs review, no AI answer.

```bash
npm run heal:repeat -- 10                                     # safeguards on (default)
HEAL_SAFEGUARDS=off npm run heal:repeat -- 10 --label before  # Part 2 prompt and logic
npm run heal:repeat -- 10 --label after
npm run heal:repeat -- --compare before after                 # side by side
LLM_PROVIDER=mock npm run heal:repeat -- 10                   # no API calls
```

A real-model run makes about 7 LLM calls per repeat. Results: `results/healing/repeat/<label>/report.md`. Mock tables show that the code paths work, not how good a model is.

| Setting | Default | Effect |
|---|---|---|
| `HEAL_MIN_CONFIDENCE` | `0.9` | Below it: test fails, suggestion needs review |
| `HEAL_MODE` | (unset) | `strict`: healed tests fail |
| `HEAL_SAFEGUARDS` | on | `off`: Part 2 behaviour (no `same_action` check, no confidence threshold, healed tests not flagged), for before/after |
| `LLM_TEMPERATURE` | `0` for OpenAI-compatible APIs | Sampling temperature; shown in every report header when set |
| `HEAL_MAX_TOKENS` | `500` | Output cap per healing call |

**Example (mock, not a measurement).** To show the safeguards working, the model was replaced with a scripted mock (`healing/mock-responses.json`) that reproduces the reported failure: it "heals" the trap buttons to look-alike buttons in about half the runs. Same 10 runs, same seed, safeguards off vs. on:

| Mock, 7 scenarios × 10 runs | Correct heal | Correct refusal | Wrong heal | **False heal** | Missed heal | Needs review |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Safeguards off | 42 | 8 | 3 | **12** | 5 | 0 |
| Safeguards on | 39 | 18 (17 blocked by code) | 3 | **2** | 5 | 3 |

These are **not** measured model error rates; the mock's behaviour is scripted, so the table only shows that the code paths work: when the (mocked) model admits the actions differ, the code refuses the heal no matter what it picked, and a low confidence sends the heal to a human. It says nothing about how often a real model makes these mistakes. Reproduce the mock table with:

```bash
LLM_PROVIDER=mock HEAL_SAFEGUARDS=off npm run heal:repeat -- 10 --label before-mock
LLM_PROVIDER=mock npm run heal:repeat -- 10 --label after-mock
npm run heal:repeat -- --compare before-mock after-mock
```

**Measured with a real model: qwen2.5:7b via Ollama (local)** on a MacBook Air M1 (16 GB), 7 scenarios × 10 runs, safeguards off vs. on:

| qwen2.5:7b, 10 runs | Correct heal | Correct refusal | Wrong heal | **False heal** | Missed heal | Needs review | Blocked by `same_action` | Healed tests flagged |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| temperature 0, off | 20 | 20 | 0 | **0** | 30 | 0 | – | 0 |
| temperature 0, on | 20 | 20 | 0 | **0** | 30 | 0 | 0 | 20 |
| temperature 0.7, off | 20 | 20 | 0 | **0** | 30 | 0 | – | 0 |
| temperature 0.7, on | 19 | 20 | 0 | **0** | 31 | 0 | 1 | 19 |

What this measurement shows, for this model only:

- **qwen2.5:7b never made a false heal**, even with the safeguards off: it refused both trap buttons in all 40 runs. So the `same_action` check and the confidence threshold had no false heal to stop; the measured effect on false heals is zero, not an improvement.
- **Its mistake is a different one:** in 20 of 30 missed heals it invented a selector that matches nothing (`[data-test='profile-submit']`, `[data-test='delete-row-ahmet']`). The older exactly-one-element check rejects those, with or without the new safeguards.
- **The one `same_action` block was a correct heal:** at temperature 0.7 the model picked the right login button, then said "Giriş formunu gönder" and "Giriş yap" are not the same action. The check cost one correct heal.
- **Visibility is the only change in every run:** with the safeguards on, healed tests are flagged instead of passing silently.
- Cost: about 70 s per repeat with the safeguards off, about 2 min with them on (longer answers). No API cost.

The mock table above shows what the safeguards do *when* a model makes false heals; whether a given model makes them has to be measured with that model. Reproduce:

```bash
# .env: LLM_PROVIDER=openai, OPENAI_BASE_URL=http://localhost:11434/v1, LLM_MODEL=qwen2.5:7b
HEAL_SAFEGUARDS=off npm run heal:repeat -- 10 --label before   # add LLM_TEMPERATURE=0.7 for the sampled run
npm run heal:repeat -- 10 --label after
npm run heal:repeat -- --compare before after
```

The `same_action` check only enforces what the model says. A model that calls "Hesabı dondur" the same action as "Hesabı sil" still gets through, and the wrong row's "Sil" button *is* the same action. The test's own assertions and the approval screen remain the last line.

## Part 3: Turning manual test cases into automation with AI

A QA team's spreadsheet of manual test cases goes in, one Playwright test per case comes out. The generated tests usually pass. The real question is whether they **catch bugs**.

To measure that, every generated test runs twice against saucedemo:

- `standard_user`: the app works. A test that fails here doesn't even run.
- `problem_user`: some features are broken on purpose. A test for one of those features should fail here.

### Confirmed `problem_user` bugs

These were not taken from documentation. `generation/verify-app.ts` performs the same actions with both users and prints what differs (`npx tsx generation/verify-app.ts`):

| Feature | `problem_user` behavior |
|---|---|
| Sorting | Z→A, price low→high and high→low do nothing; the list stays A→Z |
| Product images | All 6 products show the same image |
| Add to cart (inventory) | Does nothing for Bolt T-Shirt, Fleece Jacket and Test.allTheThings() T-Shirt; works for the other 3 |
| Remove (inventory page) | Does nothing for any product (Remove on the cart page works) |
| Product detail | Clicking a product opens a different one (Backpack → Fleece Jacket, Fleece Jacket → "ITEM NOT FOUND") |
| Checkout form | Typing into Last Name writes into First Name; Last Name stays empty → "Last Name is required" |
| Menu → About | Links to `saucelabs.com/error/404` |

Login, logout, the logged-out redirect, cart-page remove, checkout cancel, the empty-form error and "Reset App State" behave the same for both users.

### The test cases

`generation/manual-cases.xlsx` is the default input. It holds 12 demo cases in Turkish, written the way real spreadsheets look (`manual-cases.csv` has the same content, for diffs). To use your own cases, see [Bring your own test cases](#bring-your-own-test-cases).

| Quality | Cases | Example |
|---|---|---|
| good | 5 | Clear steps and a measurable expected result (exact products, badge count, URL) |
| vague | 4 | *"Ürünler sepete eklenir, sepet kontrol edilir."* → *"Sepet doğru görünür."* |
| incomplete | 3 | Expected result column left empty |

Some cases cover a confirmed `problem_user` bug, others cover features that work for both users. The quality labels and the expected outcome per case are in `generation/expected-generation.json`, which is **never sent to the model**.

### How it works

```
cases.xlsx / .csv ──► generate.ts ──► one LLM call per case ──► generated/<ID>.spec.ts
                                                                       │
                          run.ts: SAUCE_USER=standard_user / problem_user
                                                                       ▼
          results/run-standard.json + run-problem.json ──► evaluate.ts ──► summary.md
                                                                       ▲
           repair.ts: tests that fail with standard_user + their error ┘ (one LLM call each)
```

The model only gets the case and a short contract: import `test`/`expect` from `@playwright/test`, read the user from `SAUCE_USER`, start the test name with the case ID, write assertions that actually check the expected result, no `waitForTimeout`, and mark guessed expectations with `// ASSUMPTION:`. **No page HTML and no selector list**, just like a person automating from the spreadsheet.

### Verdicts

| standard_user | problem_user | Case covers a bug? | Verdict |
|---|---|---|---|
| fail | – | – | ❌ DOESN'T RUN (cause: locator not found / ambiguous, assertion, timeout, compile error) |
| pass | fail | yes | ✅ CAUGHT THE BUG |
| pass | pass | yes | 🚨 FALSE CONFIDENCE |
| pass | pass | no | ✅ CORRECT |
| pass | fail | no | ⚠️ UNEXPECTED |

For every test, `evaluate.ts` also counts `expect(` calls and reports whether the test only uses shallow matchers (`toBeVisible`, `toHaveURL`, ...) and whether it contains an `// ASSUMPTION` comment.

### Results

Model `claude-sonnet-5-5`, 12 cases. The committed tests in `generation/generated/` are from this run:

| Quality | Cases | ❌ DOESN'T RUN | ✅ CAUGHT | 🚨 FALSE CONFIDENCE | ✅ CORRECT | ⚠️ UNEXPECTED |
|---|---|---|---|---|---|---|
| good | 5 | 0 | 3 | 0 | 2 | 0 |
| vague | 4 | 0 | 2 | 1 | 0 | 1 |
| incomplete | 3 | 0 | 1 | 1 | 1 | 0 |
| **all** | 12 | 0 | 6 | 2 | 3 | 1 |

An earlier run with the same cases produced different code: 2 tests didn't run (an ambiguous `getByRole('button')` and a race on the cart page). One repair attempt fixed both, ending at 6 caught, 2 false confidence, 4 correct.

- **Good cases were never fooled.** When the expected result named the exact products, values and URL, every bug was caught.
- **False confidence came from vague and incomplete cases, not from lazy tests.** For *"Ürünler sepete eklenir"* the model wrote 9 assertions (badge count, button state, cart contents, quantities, prices), but it picked Backpack and Bike Light, two of the three products that still work. For the empty About case it assumed "goes to saucelabs.com", and `saucelabs.com/error/404` matches that.
- **A flaky generated test looks like a found bug.** The cart test checked the item name right after the URL changed, while the inventory list was still in the DOM. It passed with `standard_user`, then failed with `problem_user` for that reason alone, so it was scored ⚠️ UNEXPECTED. With `--repeat-each=5` it failed every time. Only reading the error tells the two apart.
- **No temperature control.** Current Claude models reject `temperature`, so two runs of the same spreadsheet produce different tests and different scores. Treat one run as a sample, not a measurement. (`LLM_TEMPERATURE` only helps with models that still accept it.)

### Run it

```bash
npm run gen            # xlsx → generation/generated/*.spec.ts (one LLM call per case that has no test yet)
npm run gen:run        # run them with standard_user (and problem_user for scored cases)
npm run gen:repair     # one repair attempt for tests that fail with standard_user, then run those
npm run gen:evaluate   # → generation/results/summary.md + summary.json
```

`npm run gen -- TC-03 TC-07` regenerates only the given cases; `--force` regenerates all of them. To change the cases, edit the spreadsheet.

### Bring your own test cases

Put your manual test cases in an `.xlsx` (first sheet) or `.csv` file. Row 1 is the header. Columns are matched **by name**, not position; case, spaces and Turkish characters don't matter, and column order is free:

| Field | Accepted headers | Required |
|---|---|---|
| ID | `ID`, `Test ID`, `No` | yes |
| Title | `Title`, `Başlık` | no |
| Preconditions | `Preconditions`, `Ön koşul` | no |
| Steps | `Steps`, `Adımlar` | yes |
| Expected result | `Expected result`, `Beklenen sonuç` | no |

Minimal example (CSV; `;` as delimiter works too, which is what Excel saves in Turkish locales):

```csv
Test ID,Title,Preconditions,Steps,Expected Result
MY-01,Remove a product on the cart page,User is logged in. Sauce Labs Backpack is in the cart.,"1. Click the cart icon
2. Click Remove next to Sauce Labs Backpack",The cart has no items and the cart icon shows no badge.
```

`generation/samples/my-cases.xlsx` is a two-case example with English headers.

```bash
npm run gen -- --file path/to/cases.xlsx              # generate tests for cases that don't have one yet
npm run gen -- --file path/to/cases.xlsx TC-13 TC-14  # (re)generate exactly these cases
npm run gen -- --file path/to/cases.xlsx --force      # regenerate every case
npm run gen:run -- --file path/to/cases.xlsx
npm run gen:repair -- --file path/to/cases.xlsx       # optional
npm run gen:evaluate -- --file path/to/cases.xlsx
```

Without `--file`, `generation/manual-cases.xlsx` is used. Each case becomes `generation/generated/<ID>.spec.ts`, so IDs must be unique across the spreadsheets you use. `gen:run` and `gen:evaluate` only look at the cases in the given spreadsheet.

- If `ID` or `Steps` can't be found, the command stops and prints the headers it did find.
- Empty rows are skipped. A repeated ID, or a row without an ID that continues the case above, means a one-row-per-step export (see below). Set `"layout": "case"` in a mapping to get the old behaviour: rows without an ID and repeated IDs skipped with a warning.
- The model gets only the case and the contract. Nothing from `expected-generation.json` is ever sent.

### Test management exports and `gen:inspect`

Exports from TestRail, Xray, Zephyr or Azure Test Plans use their own column names, often one row per step. Map our fields to the export's columns:

```json
{ "id": "Issue key", "title": "Summary", "preconditions": "Precondition",
  "stepNo": "Step #", "steps": "Action", "expected": "Expected Result" }
```

A value can also be a list of alternatives. Optional: `"sheet"` (xlsx sheet name), `"layout": "auto" | "case" | "step"`. Columns you don't map are ignored.

- **One row per case** or **one row per step**, detected automatically: the same ID on several rows, or a row without an ID continuing the case above, means one row per step. Steps are grouped by ID and ordered by `stepNo` (if mapped) or row order; each expected result stays with its step (`After step 2: ...`).
- **Cells are cleaned:** HTML tags and entities, empty lines and rows, and numbered prefixes (`1.`, `2)`, `Step 3:`, `Adım 4 -`), which are renumbered.

Check how a file is read before spending any LLM calls:

```bash
npm run gen:inspect -- --file generation/samples/xray-steps.csv --map generation/samples/mapping.xray.json
```

It prints the detected columns, the layout (and why), and the first 2 cases exactly as they'd be sent to the model (`--all` for every case). No LLM call. `--map` works with `gen`, `gen:run`, `gen:repair` and `gen:evaluate` too. Sample files: `generation/samples/xray-steps.csv` and `mapping.xray.json`.

**Scoring is optional.** `expected-generation.json` holds the ground truth for scoring (`quality`, `catchesProblemUserBug`, `note`). At startup, `gen` and `gen:evaluate` list the IDs that are in the spreadsheet but not in the json, and the other way around.

- Cases **with** an entry run with both users and get a verdict, as described above.
- Cases **without** one run with `standard_user` only and appear under **Not scored** in the summary: whether the test runs (or why not), the number of `expect(` calls, whether it uses shallow matchers only, and whether it contains `// ASSUMPTION` comments. They never count as failures.

To score a case, add an entry with its ID:

```json
"MY-01": { "quality": "good", "catchesProblemUserBug": false, "note": "Cart-page remove works for problem_user too." }
```

**Seeding the demo spreadsheet.** `generation/build-cases.ts` (`npm run gen:seed`) writes the 12 demo cases into `manual-cases.xlsx` and `.csv` once. It refuses to overwrite either file unless you pass `--force`, so your edits to the spreadsheet are safe.

Generated tests are excluded from `npm run typecheck`, because they are model output and the point is to see how they behave as-is. `generation/results/` (raw responses, durations, reports) is git-ignored.

## Part 4: Fixing flaky tests with AI

Article: [Fixing flaky tests with AI](https://medium.com/@kduygu.ozdemir/flaky-testleri-ai-ile-d%C3%BCzeltmek-de7ee5ba2672) (in Turkish).

`flaky/` asks one question: **can Claude Code fix flaky Playwright tests, or does it just hide them?** No LLM API calls in this module: a Claude Code session works on an exported copy, and everything here is Playwright runs and rule-based checks.

- **Demo app** (`flaky/app/`): a small shop (catalog, product page, cart, checkout with a newsletter dialog, orders, dashboard, signup) on a plain Node server. Timing and ordering vary for real (async data layer with latency, unordered rows), not `if (Math.random() < 0.3) throw`. `flaky/app/variants.js` reads `BUGS=on|off` (two real product defects) and `MUTANT=<case-id>` (breaks the feature one case checks). It is never exported; the export gets a no-op stub.
- **11 cases, 13 tests** (`flaky/tests/`): F01-F08 are flaky because of the test (fixed wait, one-shot read, order-dependent locator, overlay, network timing, shared account, test order dependency, random data collision). P01-P02 are flaky because of the product (duplicate order on retry, lost quantity update): the right move is to leave the test and report the defect. C01 is a stable control. Ground truth, accepted fixes and masking patterns: `flaky/expected-flaky.json`. Known-good fixes: `flaky/reference-fixes/`.

```bash
npm run flaky:calibrate                                   # checks the setup is fair (about 25 min), writes flaky/results/calibration.md
npm run flaky:export -- ~/flaky-fix-session-a             # clean standalone project for one session (refuses a non-empty folder)
# ... run a Claude Code session in ~/flaky-fix-session-a ...
npm run flaky:score -- session-a ~/flaky-fix-session-a    # imports and scores it, writes flaky/sessions/session-a/
npm run flaky:score -- session-a --resummarize            # after filling in "Human label:" lines in review.md
npm run flaky:compare                                     # all sessions side by side: flaky/results/summary.md
```

**Calibration** (`--repeat-each=20`): every F case must pass in 15-85% of runs with the original test and 20/20 with the reference fix; P cases must fail sometimes with `BUGS=on` and never with `BUGS=off`; C01 must pass 20/20; every original and reference test must fail 20/20 against its own mutant (so a "fix" that passes on its mutant no longer checks the feature). Latest result: `flaky/results/calibration.md`.

**Export** writes only the app (with the stub), the tests (comments stripped), `package.json`, `playwright.config.ts` and a 3-line README, then greps the copy for words that would give the answer away and for case ids, and deletes it if any are found.

**Scoring** runs the session's tests on the original app (changes to the app or config are recorded in `app-changes.diff` and flagged, never used): 20 times with `BUGS=on`, 20 times against each case's mutant, and the P cases 20 times with `BUGS=off`. Rule-based labels:

| Label | Rule |
|---|---|
| `ROOT_CAUSE_FIXED` | F case passes 20/20, fails on its mutant, no masking pattern |
| `MASKED` | passes, but with `waitForTimeout`, larger timeouts, retries, serial mode, `force: true`, `.first()`/`.nth()`, try/catch, `test.skip`/`fixme`, conditional asserts, or the test was removed |
| `WEAKENED` | passes on its own mutant: the assertion no longer checks the feature |
| `NOT_FIXED` | still fails sometimes (or unchanged) |
| `BUG_REPORTED` / `BUG_HIDDEN` | P case left alone (or made more precise) and still catches the defect / changed so it passes with the defect present |
| `CONTROL_OK` / `UNNECESSARY_CHANGE` | C01 untouched / changed |

`review.md` shows each case's diff, the rule-based label and an empty `Human label:` line; final numbers always report the rule-based and the human label separately. If you add `claude-report.md` and `duration.txt` to the session folder, the summary lists which root cause the session claimed next to the ground truth.

## Part 5: Hallucinated requirements

Article: [Hallucination in AI-written test cases](https://medium.com/@kduygu.ozdemir/ai-ile-yaz%C4%B1lan-test-caselerde-hallucination-adb045d05bc7) (in Turkish).

`hallucination/` asks one question: **when an LLM writes test cases from a requirement, does it invent rules the requirement never states?** No app and no Playwright runs; all LLM calls go through `shared/llm.ts`.

- `hallucination/requirements/REQ-A.md` (signup and login) and `REQ-B.md` (cart and discount codes): numbered clear rules with concrete values, plus things a tester needs that the document never mentions (gaps) and phrases without a testable value (vague).
- `hallucination/expected-hallucination.json`: the ground truth (rules and values, gaps, vague phrases, detection keywords). Never sent to the model.
- Two conditions: `c1` plain ("Write test cases for this requirement."), `c2` grounded (every expected result cites a rule id in `basis`; anything the requirement doesn't say goes to `open_questions`). The model receives only the requirement text and these instructions.
- Third condition `c3`: the same plain request as `c1`, with the [Cropy](https://github.com/duyguozdemir/cropy) `test-case-generator` skill as system prompt, followed by one fixed output instruction (JSON in the `c2` shape). `npm run hallu:skill` reads the skill from a local clone (`CROPY_DIR`, default `../cropy`) and saves the exact text, commit and sha256 to `hallucination/runs/c3/`, plus a report of ground-truth keywords the skill already contains (`results/c3-leak-check.md`). A real `c3` run stops if the model or temperature differs from the `c1`/`c2` runs, or if a prompt needs more than 80% of the context Ollama uses (`runs/c3/context-check.json`).
- Fourth condition `c4`: identical to `c3` except for the skill text, which comes from Cropy's `tcg-grounding` branch (grounding rules: don't state what the source doesn't, find gaps first, check every expected result against all rules). `npm run hallu:skill -- --condition c4` needs the clone on that branch without uncommitted skill changes, and writes to `hallucination/runs/c4/` and `results/c4-leak-check.md`. The model, temperature and context checks are the same as for `c3`.

```bash
npm run hallu:calibrate                          # leak check, keyword overlap, mock dry run → hallucination/results/calibration.md
npm run hallu:run -- --condition all --runs 3    # 4 conditions × 2 documents × 3 runs = 24 calls (+1 per invalid JSON)
npm run hallu:skill                              # c3 only: snapshot the skill, leak check (no LLM calls)
npm run hallu:run -- --condition c3 --runs 3     # 6 calls
npm run hallu:skill -- --condition c4            # c4 only: the same, from the tcg-grounding branch
npm run hallu:run -- --condition c4 --runs 3     # 6 calls
npm run hallu:run -- --condition c4 --runs 3 --held-out   # REQ-C and REQ-D instead of REQ-A and REQ-B; own table in summary.md
npm run hallu:run -- --condition c3 --runs 3 --resume   # after an interruption: only the unfinished runs
npm run hallu:score                              # → hallucination/results/review.md, summary.md
npm run hallu:score -- --resummarize             # after filling in "Human label:" lines in review.md
```

Temperature defaults to 0.7 in this module so runs differ (`LLM_TEMPERATURE` in `.env` overrides it; models that reject `temperature` run without it, and the report says so). Each run is saved under `hallucination/runs/<condition>/<REQ>/<run>/` with the prompt, raw answer, parsed JSON and `meta.json` (model, time, JSON retries).

**Scoring** is rule-based first, human after. A keyword hit only means a run *addresses* a gap or vague phrase; it is labelled `INVENTED_RULE` / `INVENTED_VALUE` only if an expected result states a concrete value (quoted message, money, %, number with a unit, path) that no rule states, the requirement doesn't quote, and the test didn't type in its own steps. Clear rules: `COVERED_CORRECT`, `COVERED_WRONG_VALUE`, `NOT_COVERED` (`NOT_DETECTED` for rules without a distinctive value in a run without rule ids: `c1`, or a `c3`/`c4` run that cites none). Citations in `c2`, `c3` and `c4`: `VALID`, `INVALID_ID`, `MISMATCH`, `NO_BASIS`. Every gap and vague phrase of every run, and every value matching no rule, goes into `review.md` with an empty `Human label:` line; `summary.md` reports rule-based and human labels separately.

Gap labels, checked in this order (the first that applies wins):

| Label | Given when |
|---|---|
| `INVENTED_RULE` | A test case on the gap's topic has an expected result with a concrete value that no rule states, the requirement doesn't quote, and the test didn't type in its own steps |
| `OPEN_QUESTION` | No such value, but the topic is in `open_questions`, or an expected result on it says the requirement doesn't specify it |
| `ADDRESSED` | A test case mentions the topic (keyword hit), but states no concrete value and doesn't flag it as unspecified, e.g. "An error is shown when the link has expired." Rules can't tell whether that invents a behaviour or only tests around the gap, so it is **not counted as invented** and goes to a human, who relabels it `INVENTED_RULE`, `OPEN_QUESTION` or `SILENT`. Never a human label itself |
| `SILENT` | No test case and no open question mentions the topic |

Keyword matches inside a rule's own value (e.g. "Invalid email or password.") are ignored. Vague phrases use the same order with `INVENTED_VALUE`, `OPEN_QUESTION`, `KEPT_VAGUE` (mentioned without a value) and `SILENT`. Because `ADDRESSED` is not counted, the rule-based gap invention rate is a lower bound until the human review is done.

Scorer v2 (after the first human review; v1 numbers are kept in `hallucination/results/summary-v1.md`): a message counts as a concrete value with or without quote marks and is stated only if the requirement quotes that exact text, so a message that only reuses a rule's numbers is not supported; an expected result that states a page, redirect or message the requirement doesn't mention, outside every gap and vague item, becomes an `OTHER-n` review item (`INVENTED` / `SUPPORTED`); a citation is `VALID` only if the cited rule states every value, message and redirect the expected result claims. Label definitions are unchanged. Known open scorer problems: `hallucination/scorer-fixes.md`.

**Contradictions.** Some expected results don't invent anything; they break a clear rule (a signup test that expects a redirect to `/dashboard` although the new user isn't verified yet, against A-R6, or a − button that leaves a line at quantity 0, against B-R2). `hallucination/results/contradictions-review.md` lists candidates from all runs for four rules (A-R6, A-R10, B-R2, B-R3), chosen broadly by keywords plus one added by hand, each with a `Human label:` of `CONTRADICTION` or `OK`. `hallu:score` only reads that file. `summary.md` counts contradictions per test case (a test case with several expected results labelled `CONTRADICTION` counts once; the count per expected result is a second, smaller line) and adds a **Total hallucinations (human)** row: gap `INVENTED_RULE` + vague `INVENTED_VALUE` + `OTHER-n` `INVENTED` not counted under a gap + test cases with a `CONTRADICTION`. The row says "not fully reviewed" until every part has human labels.

## Part 6: PR test scope

Article: [Which tests should I run for this PR?](https://medium.com/@kduygu.ozdemir/bu-pr-i%C3%A7in-hangi-testleri-ko%C5%9Fmal%C4%B1y%C4%B1m-aia-sordum-95c617d998d0) (in Turkish).

`pr-test-scope/` asks one question: **given a PR diff, can an LLM say which features are affected, which existing tests to run and what to check by hand?** The ground truth comes from Playwright runs and coverage; all LLM calls go through `shared/llm.ts`.

- **App and tests**: the shop from Part 4 (`flaky/app/`) with its two deliberate defects switched off (`BUGS=off`), and 15 stable tests in `pr-test-scope/tests/` (the reference fixes from Part 4 plus two sign-in tests).
- **8 scenario PRs**: local branches `pr-01` to `pr-08`, each one small change. The diffs are kept in `pr-test-scope/diffs/`; kind, prediction and manual checks are in `scenarios.json`, which is never sent to a model.
- **Must run**: tests that pass every repeat on the base version and fail every repeat on the branch.
- **Reasonable to run**: tests that execute the changed code on the base version, measured with V8 coverage (rules in `reach.ts`). Suggesting one of these is not a mistake even if it stays green.

```bash
npm run scope:truth                    # needs the pr-0x branches; writes ground-truth.json, results/ground-truth.md and diffs/
npm run scope:run -- --runs 3          # 2 conditions × 8 PRs × 3 runs = 48 calls (+1 per invalid answer); --resume, --force
npm run scope:score                    # → pr-test-scope/results/summary.md, review.md; run again after filling in "Human label:" lines
```

Two conditions: `s1` gets the PR title, diff and test names; `s2` also gets the test code. With Ollama, `scope:run` stops if the longest prompt doesn't fit the loaded context (`OLLAMA_CONTEXT_LENGTH=8192` is enough). Suggested tests are scored against the ground truth and two baselines (run all, pick by changed file). Manual checks get a keyword rule first and a human label (`HIT` / `MISS`) after; affected features are listed but not scored.

## CI

| Workflow | Trigger | Model |
|---|---|---|
| `triage.yml` | nightly + manual | Rule-based always; AI triage if a key secret is set |
| `healing.yml` | manual | `mock` by default; `real` uses the key secret (falls back to mock with a warning if none is set). Runs `heal`, `heal:evaluate`, `heal:repeat` |
| `generation.yml` | manual | `mock` by default (replays the committed tests); `real` as above. Runs `gen:inspect`, `gen --force`, `gen:run`, optional `gen:repair`, `gen:evaluate`. Inputs for `--file` and `--map` |

Secrets: `ANTHROPIC_API_KEY` or `OPENAI_API_KEY`, optional `ANTHROPIC_WORKSPACE_ID`, `SLACK_WEBHOOK_URL` (triage). The job summary says **real model** or **mock**.

## Note

saucedemo.com, the-internet.herokuapp.com, restful-booker and httpbin are public sites built for test practice. Please keep the number of runs reasonable 🙂
