# Reviewed content corrections (from v0.99.1)

Each JSON file in this folder is a packet of text corrections that has been applied to the data files with

```
node _apply_content_edits.js VERIFICATION/p20_edits/<packet>.json --write
```

Running a packet again changes nothing. Without `--write` the script only reports.

## How a packet is made

1. **Flagged items.** The starting list is the set of findings that the December 2026 audit rated critical (241 across the 15 study domains).
2. **Author.** Each finding is checked against the text of the source document itself (ASRM committee documents including the 2026 editions, ESHRE guidelines, PubMed abstracts of the cited trials). Where the app is wrong, the author writes the smallest replacement that makes it right. Where the app's text is correct or defensible, the record says so and nothing changes.
3. **Two independent reviewers** (Codex and agy) challenge every record: was the original wrong, is the replacement right, is it the smallest change, is the level kept.
4. **Second round.** Each reviewer reads the other's objections and sources and gives a final position.
5. **Editor.** What both reviewers accept is applied. What they still dispute is settled against the source passage, and the reason is recorded.

Rules applied throughout: only errors are corrected; well-written, mostly correct text is left alone; questions stay at the level of a senior REI fellow and explanations at the level of a senior REI physician; every fact in a replacement has a quoted source.

## Record fields

| Field | Meaning |
|---|---|
| `finding` | Audit finding the record answers (for example `D02-F009`), or `reviewers` if raised during review |
| `asset` | ID of the card, topic, tutorial, key number or definition |
| `old`, `new` | Text replaced and its replacement, as applied. `op: "set"` records change a true/false flag instead |
| `authorNew` | The author's first draft, kept when the applied text differs from it |
| `why`, `source` | The reason and the passage it rests on. `source.file` names the source text in the reviewers' working set; the documents themselves are not in this repository |
| `apply: false` | Considered and not changed |
| `review` | Each reviewer's verdict by round (`ACCEPT`, `AMEND`, `REJECT`), the decision, and a note where the decision needed one |

## Packets

| Packet | Version | Subject | Applied | Not applied |
|---|---|---|---|---|
| `P1_trigger.json` | v0.99.1 | A trial result (OHSS 5% vs. 14%) was attributed to "dual trigger"; the ASRM guideline describes the trial as 1,500 IU hCG given 35 hours after a GnRH agonist trigger. Also: the OHSS tutorial now marks agonist trigger with freeze-all as the best answer for its high-risk patient. | 43 | 5 |

## Open points

- **Triptorelin dose in the n=190 trial (Elgindy 2018).** The ASRM guideline prints 0.4 mg. One reviewer quotes the trial's methods as 0.3 mg; the paper could not be opened to confirm. The corrected passages give no dose.
