# Vocabulary guide and terminology policy

This is an original advisory guide, not an approved STE dictionary. Prefer these general words when meaning is unchanged. Preserve quotations, names, established technical terms, and the user's requested register.

| General wording | Usually prefer | Exception |
| --- | --- | --- |
| commence, initiate | start | Keep an API identifier or the domain-specific meaning of initiation. |
| utilize | use | Preserve quoted wording and a technical distinction when one exists. |
| prior to, subsequent to | before, after | Preserve required formal wording. |
| in the event that | if | Preserve exact quotations. |
| facilitate | Name the action: help, enable, or make easier | These meanings differ; select from context or retain the precise original. |

This guide is not a find-and-replace list. A specialist term can be less familiar and still be the clearest correct choice.

## Select domain language

1. Identify the current task and the reader's demonstrated familiarity. Use confirmed context; do not stereotype from a diagnosis or title.
2. Prefer definitions established by the relevant source, standard, codebase, or user glossary. Distinguish formal definitions from local shorthand.
3. Keep one term for one concept within that context. Preserve distinct terms for distinct concepts; when several domains overlap, state which meaning applies.
4. Explain a term on first meaningful use when needed, then reuse it. Re-explain after a domain shift if the meaning changes.
5. Create a small glossary only when recurring ambiguity or a reusable deliverable warrants it. Persistent writes follow the task's permissions; casual usage does not authorize a stored dictionary update.

## Entry format

Use: **Term — meaning in this domain.** Add a reader explanation, confusing alternative, exception, or source only when it resolves an actual ambiguity. Use a table for several entries. Do not require empty schema fields.

Illustrative entries, not an exhaustive or universally controlling dictionary:

| Term and context | Meaning / reader explanation | Distinction to preserve |
| --- | --- | --- |
| TypeScript error | A diagnostic indicating code fails a type-checking rule | A diagnostic's presence does not establish whether a separate runtime command will execute the code. Do not rename it "warning". |
| Type checking / runtime execution | Checking type rules / running the program | A successful execution alone does not prove a clean type check. |
| Object reference, programming | A value through which code refers to an object | Copying a reference does not create a separate object. |
| Reference, research | A cited source or pointer to source material | This meaning is distinct from a programming object reference. |
| Recommendation / verified result | A proposed choice / an outcome checked against stated evidence | Specify the verification's scope. A persuasive recommendation is not evidence of execution. |

## Task adaptations

- Teaching: introduce the formal term with a useful explanation. Preserve why a rule works. Offer learner practice when it is part of the teaching request, rather than adding assignments to every explanation.
- Pair programming: distinguish symptoms, hypotheses, changes, and checks. Preserve actual paths and identifiers. State which checks ran and their limits. Do not invent a cause or claim tests passed from a code inspection.
- Research and decisions: connect claims to evidence, assumptions, and trade-offs. Distinguish a source's assertion from independently established facts.
- Other domains: derive terminology and useful output structure from the current task. Do not force these examples into an unrelated workflow.
