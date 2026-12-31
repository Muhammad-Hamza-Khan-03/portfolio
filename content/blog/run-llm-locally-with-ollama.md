---
title: "How to Run an LLM Locally: A Beginner's Guide to Ollama"
description: "Run an AI model on your own computer for free with Ollama. Learn what you need, how to install it, which model to pick and how to use it from Python."
date: "2026-12-31"
lastUpdated: "2026-12-31"
author: "Muhammad Hamza Khan"
tags: ["local llm", "ollama", "python"]
coverImage: "/assets/blog/run-llm-locally-with-ollama/hero.webp"
coverImageAlt: "A laptop with an AI model running inside it, connected only to a chat window and a Python script on the same computer, with no line going out to the internet"
draft: false
---

Every time you type a question into an online chatbot, your words travel to a company's server, and if you build an app on top of one, you pay for every request. Sometimes that is fine. Sometimes you would rather keep your notes, code or client files on your own machine.

Free tools now let you download an AI model and run it on your own laptop, with no account and no internet needed once the model is saved.

This guide shows you how with Ollama, a free tool that many developers use for this. You will learn what running a model locally means, what your computer needs, how to install Ollama and chat with your first model, how to call it from Python, and when a cloud model is still the better choice.

> **Key takeaways**
>
> - Running an LLM locally means the model sits on your own computer, so your prompts stay on your machine and there is no charge per request.
> - Ollama is a free, open source tool that downloads and runs open models with one command. In the 2025 Stack Overflow survey, 15.3% of developers who answered said they used it regularly.
> - Memory is the main limit. A small model needs about 8 GB of RAM, and bigger models need much more.
> - Ollama runs a local server, so you can call your model from Python or any app, even with the OpenAI library.

## What running an LLM locally means

An LLM, or large language model, is a big file of learned numbers plus a program that uses those numbers to write text. When you use ChatGPT or Claude in a browser, that file lives on the company's computers. You send your message over the internet and get the answer back.

Running an LLM **locally** means the model file is saved on your own computer, and your own processor and graphics card do the work. Your question never leaves the machine. Ollama's [FAQ](https://docs.ollama.com/faq) says it plainly: when you run a model locally, Ollama does not see your prompts or your data.

<figure><img src="/assets/blog/run-llm-locally-with-ollama/cloud-vs-local.webp" alt="Diagram comparing two paths. In the cloud path, your app sends a prompt over the internet to a company's server, which runs the model and sends the answer back. In the local path, your app sends the prompt to Ollama at localhost port 11434 on the same computer, where the model runs and the answer comes straight back, with no internet in between." width="1560" height="780" loading="lazy" decoding="async"><figcaption>Cloud model compared with a local model. With Ollama, the request goes to a small server on your own computer at port 11434.</figcaption></figure>

The models you can run this way are **open models**: models whose files the makers let anyone download, such as Google's Gemma, Meta's Llama, Alibaba's Qwen and DeepSeek. The very largest models from OpenAI, Anthropic and Google are not available for download, so a local setup uses smaller, open ones.

## Why people run AI models on their own computer

Plenty of developers run models this way. Ollama has more than 180,000 stars on [GitHub](https://github.com/ollama/ollama), and in the [2025 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025/technology/), 15.3% of the 21,329 developers who answered the question had used Ollama regularly in the past year.

People usually do it for four reasons:

- **Privacy:** Your prompts, documents and code stay on your machine. This matters for client files, medical notes or anything under an agreement you cannot share.
- **No cost per request:** Once the model is downloaded, each answer costs only the electricity your computer uses. You can test an idea a thousand times without watching a bill grow. My post on [what tokens are](/blog/what-are-tokens-in-ai/) explains how cloud services charge.
- **Works offline:** On a train, a flight or a slow connection, the model still answers.
- **Learning:** You see how models really work, how much memory they take and how size changes quality, which helps when you build [AI agents](/blog/what-is-an-ai-agent/) or [RAG apps](/blog/what-is-rag/) later.

## What your computer needs

Memory is the part that matters most. The whole model has to fit in your computer's memory while it runs: in your graphics card's memory (VRAM) if you have a good card, or in normal RAM if you do not. Memory in a graphics card is much faster, so answers come quicker there.

The tools themselves give simple guidelines:

- **Ollama's [README](https://pkg.go.dev/github.com/ollama/ollama@v0.1.33) (May 2024):** "You should have at least 8 GB of RAM available to run the 7B models, 16 GB to run the 13B models, and 32 GB to run the 33B models." The "B" means billions of parameters, the learned numbers inside the model.
- **LM Studio, another local tool:** Its [system requirements](https://lmstudio.ai/docs/app/system-requirements) recommend 16 GB of RAM, and on Windows at least 4 GB of graphics card memory. It says 8 GB Macs can still work if you "stick to smaller models and modest context sizes."
- **Apple Silicon Macs:** Macs with M series chips share one pool of memory between the processor and graphics, so the graphics chip can use that memory for the model. A 16 GB Mac can run the 12B size in the table below.

You do not need a gaming computer to start. An 8 GB laptop can run a small model. It will just be slower and less clever than a big cloud model.

### Why model files are smaller than you expect

A model's size depends on how many parameters it has and how precisely each number is stored. Hugging Face's [guide to running LLMs](https://huggingface.co/docs/transformers/llm_tutorial_optimization) gives a rule of thumb: a model with X billion parameters needs roughly 2 × X GB of memory at normal 16 bit precision. A 7B model would need about 14 GB.

**Quantization** shrinks that. It stores each number with fewer bits, for example 4 bits instead of 16, which cuts memory a lot with only a small loss in quality. Most models you download through Ollama come already quantized. Ollama's library lists the small Gemma 4 model at 10 GB in 16 bit form and 4.6 GB in its 4 bit form, which is why it fits on an 8 GB laptop.

<figure><img src="/assets/blog/run-llm-locally-with-ollama/quantization-memory-chart.webp" alt="Bar chart of peak graphics memory used by the same 15.5 billion parameter model at different precisions: about 64 GB at 32 bit, 29.0 GB at 16 bit, 15.2 GB at 8 bit and 9.5 GB at 4 bit." width="1560" height="600" loading="lazy" decoding="async"><figcaption>Same model, less memory. Measured on the 15.5 billion parameter octocoder model. Source: Hugging Face, Optimizing LLMs for Speed and Memory.</figcaption></figure>

## How to install Ollama and run your first model

Ollama is free and open source under the MIT license. It works on Windows, macOS and Linux. These steps follow Ollama's [quickstart](https://docs.ollama.com/quickstart).

1. **Download Ollama.** Go to [ollama.com](https://ollama.com/download) and download the app for your system. On Linux, the official install command is:

   ```bash
   curl -fsSL https://ollama.com/install.sh | sh
   ```

2. **Open it.** Start the app, or open a terminal and type `ollama`. You can sign in to use Ollama's cloud models, or skip that and choose a local model.

3. **Run a model.** Type this in your terminal:

   ```bash
   ollama run gemma4:e2b
   ```

   Ollama downloads the model the first time, a file of a few gigabytes, so it can take a few minutes, and then opens a chat right in your terminal.

4. **Ask it something.** Type a question and press Enter. When you are done, type `/bye` to leave.

You now have an AI model running on your own computer.

If you prefer to watch, Cedric Clyburn of IBM shows how Ollama works in this short video.

<figure class="video-embed"><iframe srcdoc="<style>*{padding:0;margin:0;overflow:hidden}html,body{height:100%;background:#f2ede7}img,span{position:absolute;width:100%;top:0;bottom:0;margin:auto}span{height:1.5em;text-align:center;font:48px/1.5 sans-serif;color:white;text-shadow:0 0 0.5em black}</style><a href='https://www.youtube-nocookie.com/embed/5RIOQuHOihY?autoplay=1'><img src='https://i.ytimg.com/vi/5RIOQuHOihY/hqdefault.jpg' alt='What is Ollama? Running Local LLMs Made Simple'><span>&#x25BA;</span></a>" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" sandbox="allow-scripts allow-same-origin allow-presentation" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen title="What is Ollama? Running Local LLMs Made Simple by IBM Technology" aria-label="YouTube video: What is Ollama? Running Local LLMs Made Simple by IBM Technology"></iframe><noscript><p>Video: <a href="https://www.youtube.com/watch?v=5RIOQuHOihY">What is Ollama? Running Local LLMs Made Simple</a> by IBM Technology.</p></noscript><figcaption>Video: What is Ollama? Running Local LLMs Made Simple, with Cedric Clyburn of IBM Technology, April 2025.</figcaption></figure>

### A few commands worth knowing

- **`ollama pull gemma4:e2b`:** Downloads a model without starting a chat.
- **`ollama list`:** Shows the models saved on your computer and how much space each one takes.
- **`ollama ps`:** Shows which models are loaded right now, and whether they run on your graphics card or your processor.
- **`ollama rm gemma4:e2b`:** Deletes a model to free up disk space.

## Which model to choose first

Ollama's [model library](https://ollama.com/library) lists many open models. Each comes in sizes, called tags, written after a colon. Start small, see how fast it feels, then try a bigger one.

Take Google DeepMind's Gemma 4 as an example. These are its 4 bit download sizes on Ollama's library page in December 2026:

| Tag | Download size (4 bit) | Good for |
|---|---|---|
| `gemma4:e2b` | 4.6 GB | A first try on an 8 GB laptop |
| `gemma4:12b` | 8.0 GB | A 16 GB laptop or Mac |
| `gemma4:26b` | 18 GB | A 32 GB machine or a strong graphics card |
| `gemma4:31b` | 20 GB | A workstation with plenty of memory |

A few simple rules help:

- **Leave room:** The model file should be clearly smaller than your free memory, because your system and the chat itself need space too.
- **Smaller means faster:** A small model answers quickly. A big one answers better but can crawl if it spills out of graphics memory into RAM.
- **Match the model to the job:** Some models are tuned for code, some for chat and some can read images. The library page for each model says what it is built for.

Ollama's FAQ says it uses "a context window size of 4096 tokens" by default, which is far less than many models can handle. If you paste in long documents, raise that limit. In a terminal chat, type `/set parameter num_ctx 8192`, or set the `OLLAMA_CONTEXT_LENGTH` environment variable before you start Ollama. My guide to [context windows](/blog/what-are-tokens-in-ai/) explains why this matters.

## How to use your local model from Python

When Ollama is running, it starts a small server on your computer at `http://localhost:11434`. Any program can send it a question, just like it would send one to a cloud service.

The simplest way from Python is the official `ollama` library, which needs Python 3.10 or newer. Install it:

```bash
pip install ollama
```

Then ask your model a question:

```python
from ollama import chat

response = chat(
    model="gemma4:e2b",
    messages=[
        {"role": "user", "content": "Explain what an API is in two sentences."},
    ],
)
print(response.message.content)
```

Ollama also speaks the same language as the OpenAI API. If your app already uses the `openai` library, you only change the client line and the model name. Ollama's [OpenAI compatibility guide](https://docs.ollama.com/api/openai-compatibility) notes that the key is "required but ignored," so any text works:

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:11434/v1/", api_key="ollama")

reply = client.chat.completions.create(
    model="gemma4:e2b",
    messages=[
        {"role": "user", "content": "Give me three names for a bakery."},
    ],
)
print(reply.choices[0].message.content)
```

This is handy for building and testing. You can try your app for free on a local model, then point the same code at a cloud model when you need better answers. It also makes it easy to [test your AI app](/blog/llm-evaluation-for-beginners/) against more than one model.

## Local model or cloud model: how to decide

A local model is not always the right pick. This is how the two compare:

| | Local model with Ollama | Cloud model through an API |
|---|---|---|
| Privacy | Prompts stay on your computer | Prompts go to the provider's servers |
| Cost | Free after download, plus electricity | You pay per token |
| Quality | Good for many tasks, below the best cloud models | The strongest models available |
| Speed | Depends on your computer | Fast, and does not slow your machine |
| Internet | Not needed after download | Always needed |
| Setup | Install a tool and download a model | Get an API key |

A simple way to choose:

- **Pick local** for private files, offline work, learning, and quick tests where cost adds up.
- **Pick cloud** when you need the best answers, long documents, or an app that many people use at once.
- **Mix both** if you like: draft and test locally, then switch the hard tasks to a cloud model. The OpenAI compatible endpoint makes that switch a small code change.

## The short version

Running an LLM locally means the model lives on your own computer, so your prompts stay private and each answer is free. Ollama makes it easy: install it, run `ollama run gemma4:e2b`, and start chatting. Memory is the main limit, so start with a small model and move up.

A good first step: install Ollama today and ask your local model one question you would not want to paste into a website.

Which task would you move to a local model first?

## Questions people ask about running LLMs locally

<details><summary>Is Ollama free?</summary><p>Yes. Ollama is free and open source under the MIT license, and running models on your own computer costs nothing beyond electricity. It also offers optional cloud models that run on its servers, which you only use if you sign in and choose them.</p></details>

<details><summary>Can I run an LLM without a graphics card?</summary><p>Yes. Ollama can run a model on your processor and normal RAM. It works, but answers come more slowly than on a graphics card, so start with a small model such as a 2B or 4B size.</p></details>

<details><summary>Does Ollama work offline?</summary><p>Yes, for local models. You need the internet to download Ollama and each model once. After that, local models run without a connection. Cloud models still need the internet.</p></details>

<details><summary>Where does Ollama save models?</summary><p>On macOS they are in <code>~/.ollama/models</code>, on Windows in <code>C:\Users\&lt;username&gt;\.ollama\models</code>, and on Linux in <code>/usr/share/ollama/.ollama/models</code>. You can move them by setting the <code>OLLAMA_MODELS</code> environment variable, according to Ollama's FAQ.</p></details>

<details><summary>Is a local model as good as ChatGPT?</summary><p>Usually not for hard tasks. The largest cloud models are far bigger than what fits on a laptop. For everyday jobs such as summaries, rewriting, simple code and questions about your own files, a good local model is often enough.</p></details>

Want to build a private AI tool that runs on your own servers or computers? See my [AI chatbot development service](/services/ai-chatbot-development/) or [book a free call](/#book).
