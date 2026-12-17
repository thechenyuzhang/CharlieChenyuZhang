# RELIEF · What happens after a learner gets stuck?

**Human–computer interaction · Remote learning study platform**

I built the full-stack platform for a remote programming study. A final score could tell me that a learner eventually solved a problem. To understand persistence, I needed to reconstruct what happened after an error, which type of help was available and what the learner tried next.

![Illustrative sequence from an incorrect prediction to a request for help, a second attempt and a debrief.](overview.png)

## One mistake, two kinds of support

Imagine a learner who predicts the wrong number of loop iterations.

| Support | Illustrative response | Question it addresses |
| --- | --- | --- |
| Tutor | “Write down the counter just before each test.” | Which step is unclear? |
| Reframe | “Which assumption would you revise after this result?” | How might the learner interpret the setback? |

I kept help requests separate from incorrect attempts. A learner who asks a question and then tries again follows a different path from someone who guesses twice. Treating both as a count of failures would erase the distinction.

The central design challenge is construct validity. If the task produces a mistake without frustration, we have little basis for treating a successful retry as recovery from frustration.

<details>
<summary>What an evaluation would need to distinguish</summary>

**Sequence.** Link each question, attempt, intervention route and subsequent choice in time. Separate an immediate correction from the outcome on a later problem.

**Experience.** A debrief can reveal whether learners felt stuck. A long pause could also mean that a learner was thinking carefully. The event sequence cannot settle that question alone.

**Effect.** Define the assignment procedure and comparison condition in advance. Compare retry behavior and transfer to a fresh problem separately. This walkthrough presents a study design and synthetic examples. It contains no participant media, transcripts or estimates of treatment effects.

</details>

**Related work** · [Affective dynamics in tutoring](https://github.com/thechenyuzhang/llm-ensemble-affective-tutoring) · [All projects](../../README.md)

Chenyu Zhang · Public case study · Source access is restricted.
