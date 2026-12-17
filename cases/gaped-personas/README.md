# How much can a persona change a rating?

**Affective computing · MIT Media Lab, Personal Robots Group**

Mentored research with Sharifa Alghowinem

I compared how a language model judged the same images under different persona prompts. Before interpreting a difference in valence or arousal, I wanted to know whether every persona had seen the same material. Eleven missing ratings all involved one image.

![Of 60 images and 20 personas, 59 images have all 20 judgments. The last has nine.](overview.png)

## A choice about the denominator

| Comparison | Observations available | Consequence |
| --- | --- | --- |
| All observed ratings | 1,189 of 1,200 possible | Eleven personas have one fewer image. |
| Same panel for everyone | 59 × 20 = 1,180 | Nine observed ratings are set aside. |
| Pairwise intersections | 36 pairs share 60 images, 154 share 59 | Each estimate needs its own denominator. |

I would start with the common panel. Every persona then encounters the same scenes. The pairwise analysis provides a sensitivity check on the choice to exclude the last image.

<details>
<summary>How to interpret a shift in ratings</summary>

For each shared image, take the difference in valence between two prompts. Repeat on the arousal axis. Two large changes in opposite directions can cancel in the mean, so inspect the paired differences alongside their average.

Coverage can be audited with identifiers alone. Determining which perspective more closely tracks human judgments would require matching each image to the appropriate reference ratings. This page reports coverage only and contains no photographs or individual ratings.

</details>

**Related work** · [Agreement in tutoring dialogues](https://github.com/thechenyuzhang/llm-ensemble-affective-tutoring) · [All projects](../../README.md)

Chenyu Zhang · Public case study · Source access is restricted.
