# From requirements to a goal graph

**University of Toronto · Summer 2018 · Research with Dr. Alicia M. Grubb**

In my first research codebase, I worked on turning requirements into iStar goal models. I learned how early an error can enter a diagram. A perfect layout can still display the wrong relationship if two names were merged or an arrow points in the wrong direction.

![A hand-worked requirement with a support team requesting access approval from an administrator.](overview.png)

## Three versions of the representation

| Version | Decision | New failure to watch for |
| --- | --- | --- |
| 1.0 | Treat noun phrases as candidates. | Repeated references can create duplicate actors. |
| 1.1 | Use similarity to connect later mentions. | Two different administrators may collapse into one. |
| 1.2 | Represent dependencies between actors. | Both names can be correct while the direction is reversed. |

Take “The support team depends on the network administrator for access approval.” If a second sentence mentions “the administrator,” the system needs to decide whether that phrase refers to the same actor. Changing that choice alters every incident edge.

<details>
<summary>Separate extraction errors from layout changes</summary>

Compare the actor set, dependency labels and directed edges before comparing rendered positions. A second check should count direction errors separately from missing links.

The archive inventory includes two nonempty JSON models and ten PNG headers for version 1.2. The schematic is a hand-worked example. The inventory verifies artifacts, and a recognition score would need independently annotated requirements.

</details>

**Related work** · [Editing and analyzing goal models](https://github.com/thechenyuzhang/Leaf2.0) · [All projects](../../README.md)

Chenyu Zhang · Public case study · Source access is restricted.
