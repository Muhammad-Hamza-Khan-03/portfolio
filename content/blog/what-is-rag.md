---
title: "What Is RAG? Retrieval Augmented Generation for Beginners"
description: "RAG lets an AI model look up facts in your own documents before it answers. Learn how it works step by step and when to use it."
date: "2026-12-25"
lastUpdated: "2026-12-25"
author: "Muhammad Hamza Khan"
tags: ["rag", "ai basics", "large language models"]
coverImage: "/assets/blog/what-is-rag/hero.webp"
cardImage: "/assets/blog/what-is-rag/card.svg"
coverImageAlt: "Diagram of how RAG works: a question goes to a search over your documents, the best passages are added to the prompt, and the AI model writes an answer with sources"
draft: false
---

You ask an AI chatbot about your company's refund policy, and it answers with total confidence. The answer is wrong, because the chatbot has never seen your policy.

RAG is a common way to fix that. It lets an AI model look things up in your own documents before it answers, the same way you would check a file before replying to a customer.

This guide explains what RAG means in plain words, how it works step by step, when it is the right choice, and what it still cannot do. You do not need to know any code to follow it.

> **Key takeaways**
>
> - RAG stands for retrieval augmented generation. The AI model first searches your documents, then writes its answer from what it found.
> - It keeps answers current without retraining the model, and it can show the sources behind each answer.
> - For most question and answer tools, RAG is a better first step than fine tuning, and a 2024 industry report found it far more widely used.
> - RAG lowers made up answers but does not remove them, so test the search step and let a person check important answers.

## What RAG means in plain words

**Retrieval augmented generation (RAG)** is a way to make an AI model search a set of documents and write its answer from what it finds. Each word in the name describes one part of the job:

- **Retrieval:** The system searches a collection of documents and pulls out the parts that match your question.
- **Augmented:** It adds those parts to the message it sends to the AI model, so the model has the facts in front of it.
- **Generation:** The model writes the answer using those facts.

Patrick Lewis and 11 other researchers introduced the idea in a [2020 research paper](https://arxiv.org/abs/2005.11401). Their system paired a language model with a searchable index of Wikipedia, and they reported answers that were more specific and more factual than the language model gave alone.

IBM Research describes it with a simple picture. Luis Lastras, director of language technologies at IBM Research, called it [the difference between an open book exam and a closed book exam](https://research.ibm.com/blog/retrieval-augmented-generation-RAG). A normal chatbot answers from memory. A RAG chatbot is allowed to open the book first.

If you would rather watch than read, Marina Danilevsky, a senior research scientist at IBM, explains RAG in this video from the IBM Technology YouTube channel.

<figure class="video-embed"><iframe srcdoc="<style>*{padding:0;margin:0;overflow:hidden}html,body{height:100%;background:#1b1f2a}img,span{position:absolute;width:100%;top:0;bottom:0;margin:auto}span{height:1.5em;text-align:center;font:48px/1.5 sans-serif;color:white;text-shadow:0 0 0.5em black}</style><a href='https://www.youtube-nocookie.com/embed/T-D1OfcDW1M?autoplay=1'><img src='https://i.ytimg.com/vi/T-D1OfcDW1M/hqdefault.jpg' alt='What is Retrieval-Augmented Generation (RAG)?'><span>&#x25BA;</span></a>" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" sandbox="allow-scripts allow-same-origin allow-presentation" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen title="What is Retrieval-Augmented Generation (RAG)? by IBM Technology" aria-label="YouTube video: What is Retrieval-Augmented Generation (RAG)? by IBM Technology"></iframe><noscript><p>Video: <a href="https://www.youtube.com/watch?v=T-D1OfcDW1M">What is Retrieval-Augmented Generation (RAG)?</a> by IBM Technology.</p></noscript><figcaption>Video: What is Retrieval-Augmented Generation (RAG)? by IBM Technology, August 2023.</figcaption></figure>

## Why AI models need RAG

A large language model learns from a huge amount of text, and then its learning stops. That leaves three gaps:

- **It does not know your private information:** Your price list, your contracts and your support tickets were never part of its training.
- **It goes out of date:** Anything that happened after training is missing, unless someone gives it the new facts.
- **It cannot show where an answer came from:** When it answers from memory, you have nothing to check the answer against.

RAG fills these gaps, and [AWS points to the same benefits](https://aws.amazon.com/what-is/retrieval-augmented-generation). Adding new data this way costs less than retraining. The model can use the latest information. It can also give answers with their sources.

## How RAG works, step by step

Every RAG system has two parts. The first part prepares your documents once, ahead of time. The second part runs each time someone asks a question.

<figure><img src="/assets/blog/what-is-rag/rag-two-parts.webp" alt="Diagram of the two parts of a RAG system. Once, ahead of time: your documents are split into small pieces, each piece is turned into numbers, and the numbers are saved in a vector database. Every time someone asks: the question is turned into numbers, the closest pieces are found in the database, those pieces are added to the prompt, and the AI model writes the answer." width="1560" height="780" loading="lazy" decoding="async"><figcaption>The two parts of a RAG system: one runs once, the other runs for every question.</figcaption></figure>

### Getting your documents ready

1. **Split the documents into small pieces.** A long manual becomes many short passages, often a few paragraphs each. Small pieces make it easier to find the exact part that answers a question.
2. **Turn each piece into numbers.** An embedding model reads each piece and turns it into a long list of numbers called an embedding. Pieces with similar meaning get similar numbers. OpenAI's [embeddings guide](https://developers.openai.com/api/docs/guides/embeddings) says its smaller model makes a list of 1,536 numbers for each piece of text by default.
3. **Store the numbers in a vector database.** It is built to find the closest lists of numbers quickly, and close numbers mean close meaning.

### Answering a question

4. **Turn the question into numbers.** The question goes through the same embedding model.
5. **Find the closest pieces.** The database returns the few passages whose numbers sit nearest to the question. This is the retrieval step.
6. **Add those passages to the prompt.** The system sends the AI model the question together with the passages, plus an instruction such as "Answer using only these passages."
7. **Write the answer.** The model replies in plain language and can name the documents it used.

When a document changes later, you update its pieces and their numbers, so the next answer uses the new version.

## A simple example

Picture a small online store with a 20 page help document about delivery, returns and payment.

A customer asks: "Can I return a shawl after two weeks?"

Without RAG, a chatbot guesses from what most stores do. It might say 30 days when the real answer is 7.

With RAG, the system turns the question into numbers, searches the help document, and finds the passage that says returns are accepted within 7 days of delivery. It adds that passage to the prompt. The model then answers "Returns are accepted within 7 days of delivery, so two weeks is too late," and points to the returns section.

<figure><img src="/assets/blog/what-is-rag/rag-with-without.webp" alt="Side by side example. Without RAG, a chatbot answers that items can be returned within 30 days of purchase, a guess from what most stores do. With RAG, it answers that returns are accepted within 7 days of delivery, so two weeks is too late, and shows it found this in the returns section of the help document." width="1560" height="640" loading="lazy" decoding="async"><figcaption>The same question, answered without RAG and with RAG.</figcaption></figure>

## RAG or fine tuning: which one do you need?

Fine tuning means training a model further on your own examples so its behavior changes, as in this [comparison of three BERT models fine tuned on medical questions](/projects/medical-qa/). It solves a different problem from RAG.

| Question | RAG | Fine tuning |
|---|---|---|
| What does it change? | The facts the model can see | The way the model writes or behaves |
| How do you add new information? | Add or update a document | Train the model again |
| Can it show sources? | Yes, it can point to the passages it used | No, the knowledge is mixed into the model |
| Best for | Answering questions from your documents | A fixed style, format or narrow task |

For most question and answer tools, RAG is the place to start. That matches what companies report: the [Menlo Ventures 2024 report](https://menlovc.com/perspective/2024-the-state-of-generative-ai-in-the-enterprise/) found RAG at 51% adoption, up from 31% the year before, while only 9% of production models were fine tuned. You can also use both, with RAG for the facts and fine tuning for the tone.

<figure><img src="/assets/blog/what-is-rag/rag-adoption-chart.webp" alt="Bar chart: the share of enterprises using RAG grew from 31% in 2023 to 51% in 2024, according to Menlo Ventures." width="1560" height="560" loading="lazy" decoding="async"><figcaption>Share of enterprises using RAG in 2023 and 2024.</figcaption></figure>

## What RAG cannot fix

A [May 2024 study by Stanford and Yale researchers](https://arxiv.org/html/2405.20362v1) tested AI legal research tools that use RAG, and they gave false or misleading information between 17% and 33% of the time. They did better than GPT-4, a general chatbot, but the error rate was still high.

Many RAG mistakes start in the search step. If the system pulls the wrong passage, the model writes a confident answer from the wrong facts. A few habits lower that risk:

- **Keep pieces focused:** A piece that covers one topic is easier to find than a long page that mixes five topics.
- **Test the search on its own:** Ask 20 real questions and check whether the right passage comes back before you judge the final answers.
- **Show the sources:** Let people see which passage an answer came from, so they can check it in a few seconds.
- **Keep documents current:** An old price list in the database gives old prices in the answers.
- **Let the model say "I do not know":** Tell it to admit when the passages do not contain the answer instead of guessing.

For questions about health, law or money, a person should still review the answer before anyone acts on it.

## The short version

RAG lets an AI model look up facts in your documents before it answers, so its answers stay current and come with sources, without any retraining.

If you are planning an AI assistant for your own documents, a good first step is to write down 20 questions your users ask most often. They will tell you which documents to load first and give you a ready made test for your search.

What would you want an AI assistant to answer from your own files?

## Questions people ask about RAG

<details><summary>Is RAG the same as ChatGPT searching the web?</summary><p>They work on the same idea. Web search inside a chatbot is a kind of retrieval: it finds pages first, then writes the answer from them. A RAG system you build usually searches your own documents instead of the open web.</p></details>

<details><summary>Do I need a vector database to build RAG?</summary><p>Not always. Small projects can store embeddings in an ordinary database or even in memory. A vector database helps when you have thousands of documents and need fast searches.</p></details>

<details><summary>Does RAG stop AI hallucinations?</summary><p>It lowers them but does not stop them, as the study of legal research tools above shows. Showing sources and testing the search step both help.</p></details>

<details><summary>Is RAG expensive to run?</summary><p>It is usually cheaper than retraining a model, because you only update documents when your information changes. The main running costs are creating embeddings, storing them, and sending a longer prompt to the AI model.</p></details>

Want RAG built on your own documents? See my [AI agents and RAG service](/services/ai-agents-and-rag/) or [book a free call](/#book).
