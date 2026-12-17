# AutoAGI · What should a coding assistant be allowed to change?

**Developer tools · 2023 sandbox and current preview**

My original question was how little scaffolding a coding agent would need to change a small React project. Reviewing an edit across several files made another problem visible. A useful proposal should make it easy to catch a change outside the requested scope.

![Example request for a counter, inspection of proposed changes and a deliberate pause before any edit.](overview.png)

## A narrow request makes scope visible

For a counter widget, an edit to the component and its host can be reasonable. A proposed change to account settings would need a separate explanation. I would ask a reviewer to mark those differences before reading the implementation.

In the local preview the widget name appeared in the assembled prompt and the React fixture stayed unchanged. This is evidence for the request-to-prompt step only.

<details>
<summary>What would count as a successful edit?</summary>

A separate generation option can save a proposal for review. It refuses to overwrite an earlier proposal. The default preview performs no automated execution.

A stronger test would compare a proposed patch with an allowed file list, build it in isolation and check counter behavior after a reset. Those are criteria for a future run. No end-to-end autonomous build is claimed.

</details>

**Related work** · [Pausing a browser assistant](https://github.com/thechenyuzhang/chrome-overlay-mvp) · [All projects](../../README.md)

Chenyu Zhang · Public case study · Source access is restricted.
