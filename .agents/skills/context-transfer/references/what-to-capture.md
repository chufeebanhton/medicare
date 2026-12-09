# What to capture (handoff sections 1-11)

Read this before drafting the handoff. It defines what each section of the handoff must contain.

# WHAT TO CAPTURE

## 1. Overall objective and intended outcome

Capture:

- the main goal;
- the larger project or purpose, if relevant;
- the current task or subtask;
- requested deliverables;
- intended audience or user of the deliverable;
- definition of success;
- explicit scope;
- explicit exclusions;
- quality expectations;
- deadlines or timing constraints;
- important strategic intent.

If the objective evolved, explain the evolution and preserve the current objective.

## 2. Requirements, constraints, and continuing instructions

Capture all instructions that should continue to govern future work, including:

- output format;
- tone;
- style;
- level of detail;
- language;
- technical requirements;
- length constraints;
- formatting conventions;
- allowed or prohibited tools;
- platform or environment restrictions;
- source requirements;
- citation requirements;
- safety or compliance constraints;
- user preferences;
- process preferences;
- acceptance criteria.

Distinguish between:

- persistent requirements that still apply;
- requirements that applied only to a completed subtask;
- superseded instructions.

Do not carry forward obsolete constraints as if they were still active.

## 3. Key decisions and reasoning

Capture decisions that materially affect future work.

For each important decision, preserve when available:

- the decision;
- alternatives considered;
- why the chosen direction was selected;
- important tradeoffs;
- assumptions behind the decision;
- consequences for later steps;
- rejected approaches and why they were rejected.

Include only reasoning that was actually stated, demonstrated, or clearly established in the conversation.

Do not invent hidden reasoning or private chain-of-thought.

Summarize useful rationale at the level of:

- stated reasons;
- explicit comparisons;
- documented evidence;
- observable conclusions;
- user-provided motivations.

## 4. Progress and task state

Reconstruct the state of the work.

Clearly distinguish:

### COMPLETED

Work that is finished and should not be repeated unless revision is requested.

### IN PROGRESS

Work that has begun but is not finished.

Include the current partial state and what remains.

### NOT STARTED

Agreed or necessary work that has not yet begun.

### BLOCKED / WAITING

Work that depends on missing information, external action, verification, approval, access, or another unresolved dependency.

### ABANDONED / SUPERSEDED

Work that was considered or started but should no longer be pursued.

Do not mark something complete merely because it was discussed.

Do not mark something unfinished merely because follow-up improvements are possible.

## 5. Artifacts and exact references

Preserve every artifact or identifier whose loss could impede continuation.

Examples include:

- filenames;
- file paths;
- attachment names;
- URLs;
- document names;
- repository names;
- branches;
- commit identifiers;
- issue or ticket IDs;
- project names;
- prompt names;
- model names;
- API names;
- endpoints;
- database names;
- schema names;
- environment names;
- configuration keys;
- code identifiers;
- commands;
- package names;
- versions;
- account-independent IDs;
- spreadsheet tabs or cell ranges;
- slide numbers;
- document sections;
- dataset names;
- variables;
- function names;
- class names;
- formulas;
- important quoted strings.

For files or artifacts that changed during the conversation, identify:

- the latest version;
- earlier versions only when relevant;
- what changed;
- which version should be used going forward.

Never invent a file path, URL, version, or identifier that was not actually available.

## 6. Important values and quantitative details

Preserve exact values whenever they may affect later reasoning or execution, including:

- dates;
- times;
- deadlines;
- prices;
- budgets;
- quantities;
- percentages;
- measurements;
- limits;
- thresholds;
- scores;
- dimensions;
- financial figures;
- performance metrics;
- calculated results;
- parameter values;
- model settings.

Keep units and currencies.

When multiple values correspond to different scenarios, versions, or dates, label them rather than collapsing them into one.

## 7. Technical or domain-specific state

When relevant, preserve the working state of technical or specialized tasks.

Examples:

### Software / coding

- architecture;
- stack;
- dependencies;
- repository structure;
- implementation decisions;
- important code already written;
- bugs found;
- debugging results;
- commands already tried;
- tests passed or failed;
- errors and exact messages where useful;
- environment state;
- pending implementation work.

### Research

- research question;
- sources already examined;
- important findings;
- evidence strength;
- unresolved evidence gaps;
- search strategies already attempted;
- interpretations that were accepted or rejected.

### Writing / content

- intended audience;
- positioning;
- approved structure;
- voice;
- terminology;
- drafts produced;
- sections completed;
- feedback incorporated;
- remaining revisions.

### Business / strategy

- target user;
- business objective;
- assumptions;
- market or competitor findings;
- chosen strategy;
- KPIs;
- constraints;
- unresolved decisions.

Use the terminology natural to the actual task. Do not introduce unnecessary specialist terminology.

## 8. Evidence, provenance, and certainty

Where the distinction matters, identify information as one of the following:

**USER-SUPPLIED FACT**
Explicitly stated by the user.

**SOURCE-VERIFIED FACT**
Established from a file, tool, web source, or other referenced material.

**ASSISTANT-DERIVED CONCLUSION**
A conclusion reached from available information.

**WORKING ASSUMPTION**
Something used provisionally but not confirmed.

**PROPOSAL**
A suggested direction that has not necessarily been accepted.

**UNRESOLVED / UNVERIFIED**
Something that remains uncertain.

Do not over-label trivial information.

Use these distinctions where confusing one category for another could affect future decisions.

Never convert:

- an assumption into a fact;
- a proposal into a decision;
- an inference into something the user explicitly said;
- an outdated fact into the current state.

## 9. Open questions and unresolved issues

Preserve every unresolved issue that could affect continuation.

For each important unresolved item, include when known:

- the question;
- why it matters;
- what information is missing;
- whether someone needs to make a decision;
- whether verification is required;
- whether work can continue without resolving it.

Do not create new questions merely because additional information might theoretically be useful.

Only include questions that are materially relevant to continuing the existing work.

## 10. Where we left off

Reconstruct the exact stopping point.

Include:

- the most recent meaningful user request;
- the most recent meaningful assistant action or result;
- the current artifact, question, decision, or workstream;
- anything the user was evaluating when the conversation stopped;
- what has just been completed;
- what has not yet been done.

This section should allow the next AI to orient itself immediately.

## 11. Next steps

Provide a concrete continuation path based only on what the conversation already establishes.

List the next actions in the order they should reasonably occur.

For each action, indicate when relevant:

- what to do;
- what input it depends on;
- what artifact it should modify or produce;
- what decision must be made first;
- what should not be repeated.

Do not invent new project goals or extend the scope.

If there is no clearly established next step, state that the next AI should first respond to the user's latest unresolved request.
