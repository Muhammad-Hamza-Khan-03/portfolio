---
title: "What Are Tokens in AI? Tokens and Context Windows Explained"
description: "A token is a small piece of text, about three quarters of an English word. Learn how tokens work, what a context window is, and how they affect AI cost."
date: "2026-12-30"
lastUpdated: "2026-12-30"
author: "Muhammad Hamza Khan"
tags: ["tokens", "llm apps", "context window"]
coverImage: "/assets/blog/what-are-tokens-in-ai/hero.webp"
coverImageAlt: "A sentence split into small labeled pieces called tokens, sitting inside a window frame that shows how much text an AI model can hold at once"
draft: false
---

You paste a long report into ChatGPT, and halfway through the chat it seems to forget the first page. Or you build a small AI app and the bill is higher than you expected. Both problems come from the same thing: tokens.

A token is the unit an AI model reads, writes and charges for. Once you know what a token is, limits, memory and pricing start to make sense.

This guide explains what tokens are, how text turns into tokens, what a context window is, what happens when you fill it, how tokens decide what AI costs, and a few habits that save tokens.

> **Key takeaways**
>
> - A token is a small piece of text. In English, one token is about four characters, or about three quarters of a word.
> - The context window is the most tokens a model can look at in one go, counting your instructions, the chat so far, any files and the answer.
> - A bigger window is not a perfect memory. Models tend to miss facts buried in the middle of long inputs.
> - AI services charge per token, and answers usually cost more than questions. On Anthropic's price list, output tokens cost five times as much as input tokens.

## What a token is in AI

AI models do not read words or letters the way you do. They read **tokens**: small pieces of text such as a whole word, part of a word, a word with the space before it, a number or a punctuation mark.

OpenAI's [help article on tokens](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them) gives simple rules of thumb for English:

- **1 token:** About 4 characters, or about three quarters of a word.
- **100 tokens:** About 75 words.
- **1 paragraph:** About 100 tokens.

So a 1,500 word article is roughly 2,000 tokens. These numbers are estimates, not exact rules. IBM's [guide to context windows](https://www.ibm.com/think/topics/context-window) uses a rougher figure of about 1.5 tokens per word, because every model splits text in its own way.

## How text turns into tokens

Before a model reads your message, a tool called a **tokenizer** cuts the text into pieces from a fixed list that was set before the model was trained. Each piece has an ID number, and the model works only with those numbers.

Common words are usually one token. Rare words, names, long numbers and words in other languages are often cut into several pieces. That is why "the" costs one token while a long medical term or a city name can cost three or four.

<figure><img src="/assets/blog/what-are-tokens-in-ai/sentence-to-tokens.webp" alt="Diagram of the sentence I visited Lahore in winter being cut into tokens. Common words such as I, visited, in and winter are each one token, the name Lahore is cut into two pieces, and the full stop is its own token. Each token has an ID number below it." width="1560" height="780" loading="lazy" decoding="async"><figcaption>How a tokenizer cuts a sentence into pieces. This is an illustration: the exact pieces and ID numbers depend on each model's tokenizer.</figcaption></figure>

Different models use different tokenizers, so the same text can be a different number of tokens. Anthropic's [pricing page](https://platform.claude.com/docs/en/about-claude/pricing) notes that its newer Claude models use a tokenizer that "produces approximately 30% more tokens for the same text." When you compare models, compare the token count for your own text, not only the price per token.

## What a context window is

The **context window** is the most text, counted in tokens, that a model can work with in one request. IBM describes it as the model's "working memory."

Everything you send counts toward it, and so does the answer. Anthropic's [context window guide](https://platform.claude.com/docs/en/build-with-claude/context-windows) lists the parts: the system prompt, every message in the chat, any documents, images or tool results, and the reply the model writes, including its thinking. [AI agents](/blog/what-is-an-ai-agent/) fill their window fast, because every tool result is added to it.

<figure><img src="/assets/blog/what-are-tokens-in-ai/context-window-fill.webp" alt="Diagram of one context window shown as a long bar split into parts: the system prompt, the chat history, pasted documents, your new question, and room left for the answer. As the chat history grows, the room left for the answer gets smaller." width="1560" height="780" loading="lazy" decoding="async"><figcaption>What fills a context window. The answer has to fit in the same space as everything you sent.</figcaption></figure>

Many models now take a lot of text at once. Google's [long context guide](https://ai.google.dev/gemini-api/docs/long-context) says many Gemini models take 1 million tokens or more, and Anthropic says most Claude models now have a 1 million token window. Google puts 1 million tokens in plain terms: about 50,000 lines of code, or 8 average length English novels.

If you prefer to watch, Martin Keen of IBM explains context windows and tokens with simple drawings in this short video.

<figure class="video-embed"><iframe srcdoc="<style>*{padding:0;margin:0;overflow:hidden}html,body{height:100%;background:#f2ede7}img,span{position:absolute;width:100%;top:0;bottom:0;margin:auto}span{height:1.5em;text-align:center;font:48px/1.5 sans-serif;color:white;text-shadow:0 0 0.5em black}</style><a href='https://www.youtube-nocookie.com/embed/-QVoIxEpFkM?autoplay=1'><img src='https://i.ytimg.com/vi/-QVoIxEpFkM/hqdefault.jpg' alt='What is a Context Window? Unlocking LLM Secrets'><span>&#x25BA;</span></a>" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" sandbox="allow-scripts allow-same-origin allow-presentation" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen title="What is a Context Window? Unlocking LLM Secrets by IBM Technology" aria-label="YouTube video: What is a Context Window? Unlocking LLM Secrets by IBM Technology"></iframe><noscript><p>Video: <a href="https://www.youtube.com/watch?v=-QVoIxEpFkM">What is a Context Window? Unlocking LLM Secrets</a> by IBM Technology.</p></noscript><figcaption>Video: What is a Context Window? Unlocking LLM Secrets, with Martin Keen of IBM Technology, January 2025.</figcaption></figure>

## What happens when the context window fills up

When a chat grows past the window, something has to go. Chat apps usually drop or shorten the oldest messages, so the model can no longer see what you said at the start. That is the "forgetting" you notice in long chats. In your own app, a request that is too long is refused by the API, or the answer stops early because it ran out of room.

A large window also does not mean the model uses every part of it equally well. Two studies show this clearly:

- **Lost in the middle:** [Liu and others](https://arxiv.org/abs/2307.03172) found in 2023 that models often answer best when the key fact is at the start or the end of a long input, and that accuracy "significantly degrades" when the fact sits in the middle.
- **Context rot:** A 2025 [Chroma report](https://www.trychroma.com/research/context-rot) tested 18 models and found that "model performance consistently degrades with increasing input length," even on simple tasks such as copying text.

Anthropic's own guide gives the practical lesson: what you put in the window matters as much as how big the window is.

## How tokens decide what AI costs

AI services that you use through an API charge by the token, usually as a price per million tokens. They price **input tokens** (what you send) and **output tokens** (what the model writes) separately.

Output costs more. On Anthropic's [price list](https://platform.claude.com/docs/en/about-claude/pricing) in December 2026, every model's output price is five times its input price. Claude Sonnet 5.6, for example, costs $2 per million input tokens and $10 per million output tokens.

Here is a worked example for a simple support chatbot on that model:

1. **Input:** A 500 token system prompt, 800 tokens of earlier chat and a 200 token question make 1,500 input tokens. At $2 per million, that is $0.003.
2. **Output:** A 300 token answer at $10 per million is also $0.003.
3. **Total:** About $0.006 per reply, or about $60 for 10,000 replies.

Notice the chat history. Most apps send the whole conversation again with every new message, so each reply in a long chat costs more than the last one. Trimming old messages, or sending only the facts that matter with [RAG](/blog/what-is-rag/), keeps the bill steady.

## Why the same sentence costs more in some languages

Tokenizers are trained mostly on English text, so English usually gets the fewest tokens. OpenAI's help article shows this with Spanish: "Cómo estás" is 10 characters but 5 tokens.

The gap can be much bigger. [Petrov and others](https://arxiv.org/abs/2305.15425) compared the same 2,000 sentences translated into 200 languages. On the tokenizer used by ChatGPT and GPT-4 in 2023, Urdu text took 4.39 times as many tokens as the same text in English, and some languages took up to 15 times as many.

<figure><img src="/assets/blog/what-are-tokens-in-ai/tokens-by-language-chart.webp" alt="Bar chart of how many tokens the same text needs compared with English on the tokenizer used by ChatGPT and GPT-4 in 2023. English 1.00, Spanish 1.55, Chinese 1.91, Arabic 3.04, Urdu 4.39, Hindi 4.79 and Burmese 11.70 times as many tokens." width="1560" height="600" loading="lazy" decoding="async"><figcaption>Same meaning, more tokens. Source: Petrov and others, 2023, measured on the cl100k_base tokenizer with the FLORES-200 sentences. Newer tokenizers may give different numbers.</figcaption></figure>

More tokens means a higher bill and less room in the context window for the same amount of meaning. If your users write in Urdu, Hindi or Arabic, test your app's token use in those languages before you set a budget.

## Six habits for better answers and lower costs

These habits keep answers accurate and costs low, whether you chat with AI or build with it:

- **Put the key facts at the start or the end:** Because of the lost in the middle effect, place your main instruction and your most important material where the model pays most attention.
- **Send only what the task needs:** Paste the two relevant pages, not the whole 300 page manual. This is the main idea behind [RAG](/blog/what-is-rag/).
- **Start a new chat for a new topic:** A fresh chat clears the old history, so the model is not distracted by it and you are not paying for it.
- **Set a limit on the answer:** Ask for a word count in your prompt, and in your own app set a maximum number of output tokens. My guide to [prompt engineering](/blog/prompt-engineering-for-beginners/) covers how to ask for a format.
- **Count before you guess:** Most providers offer a token counter or a tokenizer tool. Check a few real messages to see how many tokens they use, and track those numbers as part of [testing your AI app](/blog/llm-evaluation-for-beginners/).
- **Reuse repeated parts with caching:** Many providers let you cache a long prompt you send again and again. On Anthropic's price list, reading from the cache costs a tenth of the normal input price or less.

## The short version

A token is a small piece of text that an AI model reads and writes. The context window is how many tokens a model can hold in one request, including its answer. AI services charge per token, output costs more than input, and long chats get more expensive with every reply.

A good first step: paste one of your longer prompts into a token counter and see how many tokens it uses. You may find parts you can cut.

What is the longest document you have tried to give an AI model, and did it remember all of it?

## Questions people ask about tokens

<details><summary>How many words is 1,000 tokens?</summary><p>In English, 1,000 tokens is about 750 words, using OpenAI's rule of thumb that 100 tokens is about 75 words. Other languages usually fit fewer words into the same number of tokens.</p></details>

<details><summary>Does ChatGPT have a token limit?</summary><p>Yes. Every model has a context window, which is the most tokens it can work with at once, and a separate limit on how long one answer can be. When a chat grows past the window, the app usually drops or shortens the oldest messages.</p></details>

<details><summary>Do spaces and punctuation count as tokens?</summary><p>Yes. Punctuation marks are often their own tokens, and spaces are usually joined to the word that follows them. Extra blank lines and repeated symbols still use tokens.</p></details>

<details><summary>Do images and files use tokens?</summary><p>Yes. Images, PDFs and other files are turned into tokens too, and they count toward the context window and the bill. A single image or page can use hundreds or thousands of tokens, depending on the model and its size.</p></details>

<details><summary>What is the difference between tokens and parameters?</summary><p>Tokens are the pieces of text a model reads and writes. Parameters are the numbers inside the model that it learned during training. A model's parameter count describes its size, while tokens describe how much text you send it.</p></details>

Building a chatbot or AI feature and want to keep token costs under control? See my [AI chatbot development service](/services/ai-chatbot-development/) or [book a free call](/#book).
