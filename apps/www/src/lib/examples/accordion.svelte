<script lang="ts">
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "coss-svelte";

const items = [
	{
		content:
			"coss-svelte is a library of high-quality Svelte 5 components built on Bits UI for design systems and web apps.",
		id: "1",
		title: "What is coss-svelte?",
	},
	{
		content:
			"Head to the \u201CGetting Started\u201D guide in the docs. If you\u2019ve used Bits UI before, you\u2019ll feel right at home.",
		id: "2",
		title: "How do I get started?",
	},
	{
		content: "Of course! coss-svelte is free and open source.",
		id: "3",
		title: "Can I use it for my project?",
	},
];
</script>

<Accordion class="w-full" value="3">
	{#each items as item}
		<AccordionItem value={item.id}>
			<AccordionTrigger>{item.title}</AccordionTrigger>
			<AccordionContent>{item.content}</AccordionContent>
		</AccordionItem>
	{/each}
</Accordion>
