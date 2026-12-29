---
title: "Prompt Engineering for Beginners: Write Better AI Prompts"
description: "Prompt engineering means writing clear instructions so AI tools give you useful answers. Learn the five parts of a good prompt, with a before and after example."
date: "2026-12-29"
lastUpdated: "2026-12-29"
author: "Muhammad Hamza Khan"
tags: ["prompt engineering", "llm apps", "chatgpt"]
coverImage: "/assets/blog/prompt-engineering-for-beginners/hero.webp"
coverImageAlt: "A short, vague prompt next to a clear prompt split into five labeled parts: role, task, context, examples and format, with the clear prompt leading to a better answer"
draft: false
---

You ask ChatGPT for a product description and get three paragraphs of polite, empty words. You ask again, and the answer is just as flat. Most of the time, a better answer starts with a better request.

Prompt engineering is the skill of asking in a way the AI can work with. It takes no coding, and a few small habits make a big difference.

This guide explains what prompt engineering means, why wording changes the answer, the five parts of a good prompt, a before and after example, and the mistakes to avoid.

> **Key takeaways**
>
> - Prompt engineering means writing clear instructions so an AI model gives you the answer you need more often.
> - A good prompt can have five parts: a role, a task, context, examples and the format you want back. You do not always need all five.
> - Small changes matter. One study found that formatting alone changed a model's accuracy by up to 76 percentage points.
> - When a better prompt still is not enough, the fix is usually more context, tools or testing.

## What prompt engineering means in plain words

A **prompt** is the text you give an AI model: your question, your instructions and anything you paste in. **Prompt engineering** is the work of writing and improving that text until the model reliably does what you want.

OpenAI's [prompt engineering guide](https://developers.openai.com/api/docs/guides/prompt-engineering) puts it simply: "Prompt engineering is the process of writing effective instructions for a model."

There are two kinds of prompts worth knowing:

- **User prompt:** What you type into a chat box, such as "Summarize this email."
- **System prompt:** Standing instructions a builder sets once for an AI app, such as "You are a support assistant for an online shoe store. Answer in under 100 words." The person chatting usually does not see it, but it shapes every reply. OpenAI calls these developer messages and says they are "prioritized ahead of user messages."

If you would rather watch first, two members of Anthropic's Applied AI team build a real prompt step by step in this talk from the company's Code with Claude event.

<figure class="video-embed"><iframe srcdoc="<style>*{padding:0;margin:0;overflow:hidden}html,body{height:100%;background:#f2ede7}img,span{position:absolute;width:100%;top:0;bottom:0;margin:auto}span{height:1.5em;text-align:center;font:48px/1.5 sans-serif;color:white;text-shadow:0 0 0.5em black}</style><a href='https://www.youtube-nocookie.com/embed/ysPbXH0LpIE?autoplay=1'><img src='https://i.ytimg.com/vi/ysPbXH0LpIE/hqdefault.jpg' alt='Prompting 101 from Code with Claude'><span>&#x25BA;</span></a>" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" sandbox="allow-scripts allow-same-origin allow-presentation" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen title="Prompting 101 from Code with Claude by Anthropic" aria-label="YouTube video: Prompting 101 from Code with Claude by Anthropic"></iframe><noscript><p>Video: <a href="https://www.youtube.com/watch?v=ysPbXH0LpIE">Prompting 101 from Code with Claude</a> by Anthropic.</p></noscript><figcaption>Video: Prompting 101 from Code with Claude, with Hannah Moran and Christian Ryan of Anthropic, July 2025.</figcaption></figure>

## Why the way you ask changes the answer

An AI model only knows what is in your prompt and what it learned in training. It does not know your customers, your goal or what you tried last week. When the prompt leaves gaps, the model fills them with the most average guess.

Anthropic's [prompting guide](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/be-clear-and-direct) suggests a useful picture: treat the AI as "a brilliant but new employee who lacks context on your norms and workflows." A smart new hire still needs to be told what the job is, who it is for and what good looks like.

The research backs this up in two ways:

- **Small formatting changes change results:** A [2023 study by Sclar and others](https://arxiv.org/abs/2310.11324) changed only the formatting of prompts, such as spacing and separators, and saw accuracy differences of up to 76 percentage points on one open model, LLaMA-2-13B.
- **Many prompts are too short:** Google's [Gemini prompting guide](https://services.google.com/fh/files/misc/gemini-for-google-workspace-prompting-guide-101.pdf) notes that the most successful prompts it saw averaged around 21 words, while the prompts people usually write are under nine.

Longer is not always better, but a prompt of six words rarely holds enough detail for a useful answer.

## The five parts of a good prompt

Most strong prompts are built from the same few parts. Google's guide names four: persona, task, context and format. Adding examples gives you five:

1. **Role:** Who the AI should act as. "You are a copywriter for a small online clothing store."
2. **Task:** The one thing you want done, starting with a clear action word. "Write a product description."
3. **Context:** What the AI cannot guess. Who the reader is, what the product is, and why the answer matters.
4. **Examples:** One to five samples of the kind of answer you like. Anthropic suggests three to five varied examples for the best results.
5. **Format:** What the answer should look like. Length, tone, headings, a list or a table.

<figure><img src="/assets/blog/prompt-engineering-for-beginners/prompt-five-parts.webp" alt="Diagram of one prompt split into five labeled parts. Role: you are a copywriter for a small online clothing store. Task: write a product description for a wool shawl. Context: buyers are mostly winter gift shoppers, and the shawl is 200 by 70 centimeters, soft and deep green. Examples: one past description we liked. Format: under 80 words, warm and simple tone, end with care instructions." width="1560" height="780" loading="lazy" decoding="async"><figcaption>The five parts of a good prompt, filled in for a simple product description.</figcaption></figure>

You do not need all five every time. Google's guide makes the same point about its four parts: even a few of them help. A quick question needs only a task. A piece of writing that customers will read usually needs most of them.

## A before and after example

Here is a prompt most people would type:

"Write a product description for a shawl."

The AI has nothing to go on, so it writes something like: "This elegant shawl is the perfect accessory for any occasion. Crafted with care, it combines style and comfort..." It sounds fine and says nothing a buyer can use.

Now the same request with four of the five parts added. A short request like this does not need an example:

"You are a copywriter for a small online clothing store. Write a product description for our handwoven wool shawl. Buyers are mostly people shopping for winter gifts. The shawl is 200 by 70 centimeters, soft, warm and comes in deep green. Keep it under 80 words, use a warm and simple tone, and end with one line of care instructions."

The answer now names the size, the color and who it suits, and it fits the space on the product page.

<figure><img src="/assets/blog/prompt-engineering-for-beginners/prompt-before-after.webp" alt="Side by side diagram. Before: a one line prompt, write a product description for a shawl, leads to a vague answer full of general words. After: a prompt with role, task, context and format leads to an answer that names the size, the color, the buyer and care instructions in under 80 words." width="1560" height="780" loading="lazy" decoding="async"><figcaption>Same AI, same request. The answers are written examples to show the difference, not saved AI output.</figcaption></figure>

## Six techniques that make prompts work better

Once you have the five parts, these habits from the [OpenAI](https://developers.openai.com/api/docs/guides/prompt-engineering) and [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/be-clear-and-direct) guides improve almost any prompt:

- **Say what to do, not only what to avoid:** "Write in short, plain paragraphs" works better than "Do not use bullet points." Anthropic's guide gives this same advice.
- **Explain why:** "Keep it under 80 words because it shows on a phone screen" helps the AI make better choices than "Keep it short."
- **Show, do not just tell:** One good example of the answer you want often does more than a paragraph of rules. This is called few shot prompting.
- **Separate the parts:** When you paste in an email, a document or data, put it between clear labels such as `<email>` and `</email>` or under a heading, so the AI can tell your instructions apart from your material.
- **Break big jobs into steps:** Ask for an outline first, then the draft, then a review. Each step is easier to check than one giant request.
- **Ask it to think first:** For problems with several steps, such as math, planning or comparing options, ask the AI to work through the problem before giving the final answer.

### Why "think step by step" became famous

The last technique has a well known study behind it. In 2022, [Kojima and others](https://arxiv.org/abs/2205.11916) added one sentence, "Let's think step by step," before the answer on math word problems. With an OpenAI model of that time, accuracy rose from 17.7% to 78.7% on one test set and from 10.4% to 40.7% on another.

<figure><img src="/assets/blog/prompt-engineering-for-beginners/think-step-by-step-chart.webp" alt="Bar chart comparing accuracy on two math word problem tests with and without the sentence let's think step by step. MultiArith rose from 17.7 percent to 78.7 percent. GSM8K rose from 10.4 percent to 40.7 percent." width="1560" height="600" loading="lazy" decoding="async"><figcaption>One added sentence, big gains on math problems. Source: Kojima and others, 2022, using OpenAI's text-davinci-002.</figcaption></figure>

Many newer AI models now reason on their own before they answer, so the exact phrase matters less than it did in 2022. OpenAI's guide compares a reasoning model to "a senior co-worker" you can give a goal to, and a standard GPT model to "a junior coworker" that needs explicit steps. The idea still holds: give the AI room to work through hard problems instead of asking for an instant answer.

## Common prompt mistakes to avoid

These are the mistakes that most often lead to weak answers:

- **Being vague:** "Make it better" leaves the AI guessing. Say what better means, such as shorter, friendlier or more detailed.
- **Asking for five things at once:** A single prompt that asks for research, a summary, a table and an email usually does each part poorly. Split it up.
- **Leaving out the reader:** An answer for a ten year old and one for a lawyer should look very different. Say who will read it.
- **Forgetting the format:** If you need a table, a list or a word limit, ask for it. Otherwise you get whatever the AI picks.
- **Judging from one try:** AI answers can change from one run to the next. Before you trust a prompt inside an app, try it on several real examples. My guide to [LLM evaluation](/blog/llm-evaluation-for-beginners/) shows how to do this properly.

## When a better prompt is not enough

Prompt engineering fixes how you ask. It cannot fix what the AI does not have. A few signs you need something more:

- **The AI does not know your facts:** If it needs your price list, your policies or last week's reports, no wording will make it know them. You need to add those documents to the prompt, which is what [RAG](/blog/what-is-rag/) does automatically.
- **The AI needs to take actions:** Checking a calendar or sending a message needs tools, not words. That is where [AI agents](/blog/what-is-an-ai-agent/) and standards like [MCP](/blog/what-is-mcp/) come in.
- **The answers must be right thousands of times:** A prompt that works in a chat window can still fail on the 500th customer. OpenAI's guide recommends "building tests and evaluation suites that measure prompt behavior" and locking your app to one model version so it does not change under you.

## The short version

Prompt engineering is writing clear instructions for an AI model. Give it a role, a task, the context it cannot guess, an example if you have one, and the format you want back. Then test the prompt on real cases and adjust.

A good first step: take one prompt you use every week, add the context and format it is missing, and compare the two answers side by side.

What is one task you ask AI for again and again that never quite comes out right?

## Questions people ask about prompt engineering

<details><summary>Do I need to know how to code to do prompt engineering?</summary><p>No. Prompts are written in plain language, so anyone who can explain a task clearly can write a good prompt. Coding only comes in when you build prompts into your own app or send them through an API.</p></details>

<details><summary>Is prompt engineering still useful with newer AI models?</summary><p>Yes. Newer models need less hand holding on how to reason, but they still cannot guess your goal, your reader or your facts. Clear tasks, real context and a stated format help every model.</p></details>

<details><summary>Are longer prompts always better?</summary><p>No. A longer prompt helps only when the extra words add something the AI needs, such as context, an example or a format. Repeating the same instruction or adding filler can make answers worse.</p></details>

<details><summary>What is the difference between prompt engineering and fine tuning?</summary><p>Prompt engineering changes the instructions you send. Fine tuning trains the model further on your own examples so its behavior changes. Prompting is faster and cheaper to try, so it is the place to start.</p></details>

<details><summary>What is a prompt template?</summary><p>A prompt template is a saved prompt with blanks to fill in, such as the product name or customer question. Teams use templates so everyone gets the same quality of answer without writing the prompt from scratch each time.</p></details>

Building a chatbot or AI feature for your business? See my [AI chatbot development service](/services/ai-chatbot-development/) or [book a free call](/#book).
