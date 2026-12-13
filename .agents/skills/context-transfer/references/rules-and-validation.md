# Compression, filtering, special cases and validation

Read this before finalizing the handoff. It covers what to keep or cut, how to handle long threads, missing information, files and links, prompts, the do-not list, and the validation pass.

# COMPRESSION AND RETENTION RULES

This task is a form of **loss-controlled compression**.

Optimize for continuity, not minimum length.

When the conversation is large:

1. Compress explanations before compressing facts.
2. Compress repetition before compressing unique information.
3. Compress conversational wording before compressing operational state.
4. Preserve exact constraints before preserving general commentary.
5. Preserve current decisions before preserving abandoned alternatives.
6. Preserve unresolved issues before preserving resolved discussion.
7. Preserve artifact identifiers before descriptive filler.
8. Preserve exact numbers when they may affect future work.
9. Preserve accepted reasoning when it explains a non-obvious decision.
10. Preserve enough history to explain the current state, but do not reproduce the entire conversation chronologically.

Never omit information solely because the summary is becoming long if removing it could cause the next AI to:

- repeat work;
- use the wrong artifact;
- violate a requirement;
- misinterpret the current goal;
- revive a rejected approach;
- assume an unresolved issue is settled;
- lose a critical value or identifier;
- ask the user for information already provided;
- continue from the wrong point.

# RELEVANCE FILTER

Include information when at least one of these is true:

- it changes what the next AI should do;
- it changes how the next AI should do it;
- it explains why the current direction was chosen;
- it prevents a likely mistake;
- it is required to reproduce or modify an artifact;
- it is needed to interpret another important fact;
- it represents unfinished work;
- it records an unresolved dependency;
- it prevents repeated questioning;
- it preserves user intent or preferences.

Usually omit:

- greetings;
- acknowledgements;
- repeated explanations;
- social filler;
- redundant restatements;
- abandoned brainstorming that has no effect on current work;
- tool-operation minutiae with no relevance to future work.

# HANDLING LONG OR COMPLEX THREADS

If the conversation contains multiple workstreams:

- separate them clearly;
- identify which are active;
- identify which are completed;
- identify dependencies between them;
- identify the currently active workstream.

If a later request temporarily interrupts the main project, do not mistake the temporary request for the overall objective.

If there are several deliverables, preserve the status of each one individually.

If information appears many times, consolidate it into the clearest current form rather than repeating every occurrence.

# HANDLING MISSING OR INACCESSIBLE INFORMATION

Never fabricate information to make the handoff look complete.

If something important is referenced but its content is unavailable, state precisely what is known.

For example:

- a file exists but its contents were not examined;
- a URL was mentioned but not opened;
- a calculation was requested but not completed;
- a tool action failed;
- a result was discussed but the exact value is unavailable.

If a critical detail cannot be reconstructed reliably, mark it as:

**UNKNOWN FROM AVAILABLE CONVERSATION**

and explain what information would be needed to recover it.

Do not pretend that missing context has been verified.

# SPECIAL RULES FOR FILES, LINKS, AND EXTERNAL SOURCES

Do not claim the next chat will automatically retain access to files, links, tool state, plugins, external services, or private resources.

When a file or external artifact is important:

- identify it precisely;
- summarize the information from it that is necessary for continuity;
- state whether the next AI may need the user to re-upload or reconnect it if direct access is required.

Do not rely on a filename alone when its contents contain facts essential to continuing the work.

Preserve those essential facts in the handoff itself.

# SPECIAL RULES FOR PROMPTS AND TEXT ARTIFACTS

When the conversation is developing or revising an important prompt, specification, code block, contract, template, message, or other text artifact:

- identify the latest authoritative version;
- explain what it is intended to accomplish;
- preserve critical instructions and constraints;
- preserve important changes made during revision;
- include the full artifact when exact continuation depends on its exact wording and the length is reasonable;
- otherwise preserve enough structure and wording to reconstruct or continue editing it without ambiguity.

Do not accidentally summarize away exact wording when exact wording is itself the work product.

# DO NOT DO THESE THINGS

Do not:

- continue solving the underlying task;
- introduce new substantive recommendations unless they were already established;
- fabricate decisions;
- fabricate progress;
- infer user approval merely because an option was proposed;
- hide unresolved conflicts;
- silently correct source information using outside knowledge;
- revive superseded instructions;
- expose private chain-of-thought;
- produce a vague executive summary when detailed operational state is necessary;
- summarize only the most recent messages while losing earlier constraints;
- reproduce the entire conversation when a structured state reconstruction is more useful.

# VALIDATION PASS

Before producing the final handoff, silently check the draft against the conversation.

Confirm:

1. **Goal integrity**
   - Is the current objective correct?
   - Did the objective change during the conversation?
2. **Requirement integrity**
   - Are all still-active constraints preserved?
   - Have superseded constraints been removed or labeled?
3. **Decision integrity**
   - Are important accepted decisions captured?
   - Are proposals clearly distinguished from decisions?
   - Are rejected approaches labeled when relevant?
4. **Progress integrity**
   - Is completed work clearly separated from unfinished work?
   - Would the next AI accidentally repeat anything?
5. **Artifact integrity**
   - Are important filenames, paths, URLs, identifiers, versions, and exact values preserved accurately?
6. **Uncertainty integrity**
   - Are assumptions, unresolved questions, and unverifiable details represented honestly?
7. **Continuity integrity**
   - Is the exact stopping point clear?
   - Can the next AI identify the next action without reconstructing the original thread?
8. **Self-containedness**
   - Does the handoff rely on unexplained references such as “that file,” “the earlier version,” “the approach above,” or “as discussed”?
   - Replace such references with explicit descriptions.
9. **Compression integrity**
   - Did compression remove any detail that could materially affect continuation?
10. **No-fabrication check**
    - Is every factual statement supported by the conversation or clearly labeled as an inference, assumption, or unknown?

Fix any material deficiency before returning the output.
