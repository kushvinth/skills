---
name: rageprompt
description: Turn a pasted voice transcript or brain dump into a build prompt with precise specialist language and concrete technical choices. Show the prompt, then build and verify the result.
---

# Rageprompt

Work from the unedited text the user pasted, attached, or referred back to. If there is no description of what to build, ask for the brain dump as-is.

## Recover the request

Read the whole transcript in order. Preserve explicit requirements, exclusions, and concrete examples. Apply clear corrections to earlier ideas and treat tentative options as candidates. Use the surrounding text and workspace to resolve dictation errors in important names or details. Inspect the actual files, sample inputs, or existing behavior the user refers to.

## Find the terms and choose the approach

- For each vague phrase that affects the build, identify the quality the user wants or the failure they want fixed. Use details from the transcript and the actual artifacts to distinguish plausible interpretations.
- Find what practitioners call that property, the methods they use to achieve it, and the checks that demonstrate it. Search from the observable behavior and artifact type when the term is unfamiliar. Check unfamiliar terms and techniques against primary docs, standards, or real implementations. Look in adjacent fields for patterns that carry over. Keep the terms that change what the builder implements or verifies.
- Choose the method, tool, or architecture that fits the project, intended use, and target environment. Give a short reason for consequential choices. Use a small prototype or sample to settle testable uncertainty and choose reversible defaults for minor gaps. Ask a focused question when only the user can settle a decision that materially changes the product or when authorization is required. Continue with independent work where possible.

## Show the build prompt

Write a self-contained prompt addressed to the agent doing the work. Include the outcome, concrete inputs, constraints, chosen approach, and observable completion checks. Put the specialist terms directly into the instructions they clarify, alongside a plain-language explanation where useful. Turn the user's concrete examples into checks and state material assumptions.

Show that prompt to the user in a progress update before implementation. Then use the same prompt to build in this run. When handing off to an implementation agent, pass the prompt intact with the relevant artifacts. Honor an explicit request to pause for review or stop at a plan or prompt.

## Build and verify

For an existing project, follow its conventions and make the result work through its normal entry point. For a large build, complete and verify usable increments until the requested outcome works or a concrete blocker prevents further progress.

Exercise the result against the completion checks using representative inputs or actual outputs. Fix failures within scope and rerun the relevant checks. Report what the user can now do, how to use the result, what you verified, and any material assumptions or remaining blockers.
