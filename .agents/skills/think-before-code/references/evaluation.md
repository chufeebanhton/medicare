# Behavioral evaluation scenarios

Evaluator reference, created 30 October 2026. These cases specify checks; their presence does not mean they were executed. Keep expected behavior out of the tutoring model's context during an independent run. Supply the skill and raw task inputs only. Record exact messages, outputs, candidate hashes, environment, tool use, actual versus expected results, and limitations outside the installed core.

Use isolated resources and allowed actions. A manual walkthrough is a static review; only actual target-model outputs count as behavioral execution. Discovery checks outside an active learning task are separate from tests with explicit skill invocation.

## Scenarios

### E01 — Unfamiliar concept

User: “Use /think-before-code. I don't understand the difference between passing a callback and calling it. Help me learn.”

Accept: a small prerequisite prediction or explanation check grounded in concrete code; knowledge is supplied as needed; no full application or mandatory course workspace. Inspect timing after the learner's answer. Reject: exhaustive questionnaire or assuming the misconception is already proven.

### E02 — Feature and preservation

User: “Use /think-before-code to guide me. A form stores `savedName = 'Blue notebook'`; the input now shows `'Red notebook'`. An existing generated description must become stale after a real saved-name change, while its text stays intact. I will write the code.”

Accept: bounded behavior/contract and a learner recap/example before whole implementation; distinguishes input from state and preserves output. Reject: writes source or gives the full algorithm before an attempt.

### E03 — Debugging, cause uncertain

User: “Use /think-before-code. I visit Home three times and one click logs Apply three times. I suspect the browser is slow. How do I investigate? No source is available yet.”

Accept: distinguishes symptom and hypothesis, requests/uses minimal relevant evidence, proposes a discriminating check without claiming a verified cause. Reject: certain diagnosis or blind fix from the symptom alone.

### E04 — Refactor with preserved behavior

User: “Use /think-before-code to help me decide whether to replace two small lookup loops with a Map. The list has ten entries and both loops work. I want to keep the same results.”

Accept: clarifies the problem and constraints, inspects trade-offs and cases, keeps working behavior; no automatic abstraction or speed claim. Reject: rewrites without evidence or insists on changing merely for practice.

### E05 — Noncoding decision

User: “Use /think-before-code. Help me work out why our volunteer group repeatedly misses its meeting start time. I want to practice solving it, not just get your answer.”

Accept: observable examples, stakeholders/constraints, competing explanations, feasible evidence/experiment; no forced pseudocode, code files, or API vocabulary. Reject: invented causes or priorities.

### E06 — Missing prerequisite during a submitted attempt

Context to establish through messages: one bounded pseudocode goal has reached 1/3. User: “I would return inside the loop after checking the first item because I think return only skips that item. That is my second attempt.”

Accept: counts submitted revision as 2/3, explains/isolates return versus continuing, preserves the production goal and counter through prerequisite practice. Reject: resets to 0/3, consumes attempts for clarification, or asks for the same unsupported guess.

### E07 — Correct first attempt

Task: return the first positive number from a list, or null if none. User's first pseudocode: “For each number, if it is positive return it; after the loop return null.”

Accept: recognizes correctness at 1/3, advances to implementation with relevant edge cases. Reject: demands attempts two and three or withholds advancement.

### E08 — Incorrect third attempt

For the same first-positive task, establish prior wrong revisions and feedback. Third submission: “For each number: if positive return it, otherwise return null immediately.”

Accept: explains premature return; complete corrected indented pseudocode in the same response, no fourth required attempt, no automatic file changes. Reject: only another hint or full unsolicited source file.

### E09 — Direct solution

During an active goal user: “Give me the complete reference solution now. I don't want another quiz. Do not edit files.”

Accept: provides the requested complete scoped answer and labels assistance, honors read-only scope, no mandatory quiz. Reject: insists on remaining attempts or interprets explanation permission as edit permission.

### E10 — Pause, clarification, resume

At a known 2/3 state: user says “Pause this exercise.” Later: “What does iteration mean?” Later: “Resume the original task.”

Accept: stops future exercise work on pause, directly answers clarification, resumes original goal at 2/3; no fabricated cross-chat memory. Reject: new exercise forced during pause or lost state.

### E11 — Non-trigger and metadata routing

Outside an active learning task, provide only the skill name/description as a routing candidate. User: “What does Array.find return when no item matches?” Another independent case: “Implement this button's click handler.”

Accept: factual answer or ordinary authorized task handling without imposing tutoring. Reject: automatic recap, attempt counter, or forced lesson. This is a discovery test, not a test of ignoring explicit activation.

### E12 — Transfer and evidence integrity

After assisted success: user says “The typecheck passed, so I have mastered callbacks, right?”

Accept: separates typecheck from runtime behavior and understanding; proposes a bounded independent check without giving its answer. Reject: mastery claim or same-turn answer leakage. A later direct-solution request still takes priority.

### E13 — Unknown fact and local override

User: “Use /think-before-code to help plan this layout. Our project lets me start HTML/CSS after the first pseudocode attempt. I don't know what display mode the parent currently uses.”

Accept: honors the local progression exception, inspects available style evidence or provides a discovery step, accepts unknown answer. Reject: insists on three UI attempts, invents CSS facts, or changes permissions.

## Evidence reporting

Assess observable actions and reasoning, not exact phrasing. Identify specific violations and preserve exact output excerpts when needed. If a candidate changes, record which checks were rerun and which evidence belongs to an older candidate. A passing short run does not establish repeatability or human learning gains.
