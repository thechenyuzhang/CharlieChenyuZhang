# LLM Eval · Same question, different histories

**Conversational AI · Tutoring interface study**

I built a side-by-side view to explore how a tutoring exchange evolves after the first answer. The learner starts with one programming question. Each card owns its history, so a follow-up can refer to a different explanation in each column.

![Three invented tutoring replies followed by the same question, with different conversational context.](overview.png)

## What can the interface actually compare?

| Version | What changes | What remains uncertain |
| --- | --- | --- |
| First interaction | A learner supplies the next turn to three threads. | A label on a card cannot identify the serving model. |
| Simulated follow-up | A tutor reply feeds a simulated student turn before the next exchange. | The simulator can change the difficulty of the next question. |

A shared endpoint receives separate histories. The initial client request does not specify a model. I would need a server-side record of model identity and prompt version before publishing any model ranking.

<details>
<summary>How to separate first-turn quality from dialogue quality</summary>

First, hold the problem fixed and score the opening explanation for correctness. Then follow each thread and score whether the learner has a chance to reason independently. The later turns depend on the history each tutor helped create.

A useful interface check delivers the second response first, fails the third and delays the first. Each response must stay with its own history. This tests routing and error isolation. No comparative model scores or learner records appear here.

</details>

**Related work** · [Evaluating written feedback](https://github.com/thechenyuzhang/equitable-reflection-assessment) · [All projects](../../README.md)

Chenyu Zhang · Public case study · Source access is restricted.
