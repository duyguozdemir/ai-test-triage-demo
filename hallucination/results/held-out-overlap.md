# Held-out documents: keyword overlap

Draft check before any run on REQ-C / REQ-D. No model calls.

## Keyword overlap: held-out documents (REQ-C, REQ-D)

Gap/vague keywords (word-boundary, case-insensitive) that also match text a test case is likely to contain. Not failures: a keyword hit only marks a topic as addressed; INVENTED needs a concrete value no rule states.

| Keyword | Topic | Also matches |
|---|---|---|
| `no longer valid` | C-G1 | C-G7 keywords |
| `no longer valid` | C-G7 | C-G1 keywords |
| `hint` | C-V1 | C-R6 (contains this vague phrase itself) |

Test data checked: `test.user@example.com`, `reset.me@shop.test`, `NewPassw0rd1`, `Secret12345`, `abcdefghi1`, `https://shop.test/reset-password?token=abc123`, `/login`, `Order #10023`, `€29.99`, `€14.50`, `2 × €14.50 = €29.00`, `€25.05`, `quantity 2`, `Damaged`, `Changed my mind`, `delivered 10 days ago`, `/orders`
