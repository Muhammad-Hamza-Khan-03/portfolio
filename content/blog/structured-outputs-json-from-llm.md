---
title: "How to Get JSON From an LLM: Structured Outputs for Beginners"
description: "Learn how to get clean, reliable JSON from an AI model. See why asking for JSON breaks, how JSON mode and structured outputs differ, and how to do it in Python."
date: "2027-01-01"
lastUpdated: "2027-01-01"
author: "Muhammad Hamza Khan"
tags: ["structured outputs", "json", "python"]
coverImage: "/assets/blog/structured-outputs-json-from-llm/hero.webp"
coverImageAlt: "A messy customer email goes into an AI model and comes out as a neat JSON object with fields for name, order number, issue and urgency, ready for code to use"
draft: true
---

You ask an AI model to "reply in JSON," and most of the time it does. Then one day it adds a friendly sentence before the JSON, or leaves out a field, and your app crashes.

If your code needs to read what the model says, you need its answer as data your program can trust, not as a chat reply.

This guide shows you how to get that. You will learn what structured outputs are, why asking nicely for JSON is not enough, how JSON mode and structured outputs differ, how to get clean JSON in Python with a local model or the OpenAI API, and a few tips that keep it working in a real app.

> **Key takeaways**
>
> - Structured outputs make an AI model answer in a shape you define, such as JSON with fixed fields, so your code can read it without guessing.
> - Asking for JSON in the prompt works most of the time but can still fail. JSON mode makes sure the answer is valid JSON, but not that it has the fields you need.
> - Structured outputs go one step further and follow your schema. In OpenAI's own tests, a model with structured outputs matched complex schemas 100% of the time, while an older model with prompting alone scored under 40%.
> - In Python, you describe the shape once with a Pydantic class and pass it to the model. Ollama, OpenAI and Anthropic all support this.

## What structured outputs are

A language model writes text one piece at a time. That is great for chatting, but a program cannot do much with a paragraph. It needs named values it can read: a name, a number, a yes or no.

**JSON** is the most common way to pass that kind of data between programs. It looks like this:

```json
{
  "customer_name": "Sara Ahmed",
  "order_number": "48213",
  "issue": "refund",
  "urgent": true
}
```

**Structured outputs** means the model answers in a shape you set ahead of time, like the one above, instead of in free text. You give the model a **schema**, which is a short description of the fields you want, what type each one is and which ones are required. The model then fills in those fields.

<figure><img src="/assets/blog/structured-outputs-json-from-llm/text-to-json.webp" alt="Diagram of a customer email going into an AI model together with a schema that lists four fields. Without a schema, the model returns a chatty paragraph that code cannot read. With the schema, it returns a JSON object with customer name, order number, issue and urgent, which goes straight into a database, a spreadsheet or the next step of the app." width="1560" height="780" loading="lazy" decoding="async"><figcaption>The same email, two kinds of answer. A schema turns a chat reply into data your code can use.</figcaption></figure>

This is useful anywhere an AI model hands its answer to code instead of a person:

- **Pulling data out of text:** Read invoices, emails, CVs or support tickets and save the details to a database.
- **Sorting things:** Label each review as positive, negative or neutral, or each ticket by topic.
- **Filling forms:** Turn a voice note or a message into the fields of a booking or an order.
- **Feeding the next step:** Give an [AI agent](/blog/what-is-an-ai-agent/) or an automation tool clean values it can act on.

## Why asking for JSON is not enough

The first thing most people try is to ask for JSON in the prompt: "Reply only with JSON that has the fields name, order number and issue." Good [prompt engineering](/blog/prompt-engineering-for-beginners/) helps, and this works most of the time. But most of the time is not good enough when your app runs thousands of requests a day.

These are the problems you will see sooner or later:

- **Extra words:** The model starts with "Sure! Here is the JSON:" or ends with a note, so your JSON parser fails.
- **Code fences:** The JSON comes wrapped in a Markdown code block, with three backticks around it.
- **Missing fields:** A field you need is left out when the email does not mention it.
- **Wrong types:** You asked for a number and got `"forty two"`, or `"yes"` instead of `true`.
- **New labels:** You asked for "refund", "delivery" or "other", and got "Refund request".
- **Cut off answers:** The model hits its length limit halfway through, and the JSON never closes. My post on [tokens and context windows](/blog/what-are-tokens-in-ai/) explains these limits.

Anthropic's documentation puts it plainly: "If your code parses Claude's answer, one missing field can break the step that comes next." It also says these errors can happen "even with careful prompting."

## Prompt only, JSON mode or structured outputs

There are three common ways to get JSON from a model. Each one gives a stronger promise than the one before.

| | Prompt only | JSON mode | Structured outputs |
|---|---|---|---|
| How it works | You ask for JSON in your instructions | The API makes sure the answer is valid JSON | The API makes the answer follow your schema |
| Valid JSON | Usually | Yes | Yes |
| Has the fields and types you asked for | Usually | Not promised | Yes |
| Good for | Quick tests | Older models and simple cases | Any app where code reads the answer |

JSON mode solves the extra words and broken brackets, but not the missing fields or wrong types. OpenAI's [announcement of structured outputs](https://openai.com/index/introducing-structured-outputs-in-the-api/) in August 2024 says JSON mode "does not guarantee that the model's response will conform to a particular schema." Its [developer guide](https://developers.openai.com/api/docs/guides/structured-outputs) now says: "We recommend always using Structured Outputs instead of JSON mode when possible."

The difference shows in OpenAI's own tests on following complex JSON schemas:

<figure><img src="/assets/blog/structured-outputs-json-from-llm/schema-eval-chart.webp" alt="Bar chart from OpenAI's August 2024 test on following complex JSON schemas. The older GPT 4 model from June 2023, using prompting alone, scored under 40 percent. GPT 4o from August 2024 with structured outputs turned on scored 100 percent." width="1560" height="560" loading="lazy" decoding="async"><figcaption>Share of answers that matched a complex JSON schema. Source: OpenAI, Introducing Structured Outputs in the API, August 2024.</figcaption></figure>

Newer models follow prompts much better than that older one, so prompting alone does better today. But a schema turns "almost always" into "always," and that is what you want when code depends on the answer.

## How structured outputs work behind the scenes

A model writes its answer one [token](/blog/what-are-tokens-in-ai/) at a time, choosing each next piece from many options. With structured outputs, the system looks at your schema before each choice and blocks every token that would break it.

Say the schema needs `"urgent"` to be `true` or `false`. When the model reaches that field, the only tokens it is allowed to pick are the ones that spell `true` or `false`. It cannot write "yes," it cannot skip the field, and it cannot add a sentence after the closing bracket.

<figure><img src="/assets/blog/structured-outputs-json-from-llm/constrained-decoding.webp" alt="Diagram of the model writing the JSON answer step by step. At the urgent field, the model's possible next words are shown: true and false are allowed by the schema and stay open, while yes, maybe, a line of chat text and skipping the field are blocked and crossed out." width="1560" height="630" loading="lazy" decoding="async"><figcaption>At each step, the schema decides which next tokens the model may pick. This is often called constrained decoding.</figcaption></figure>

OpenAI describes the same idea: it turns the schema into a set of rules and, after each token, allows only the tokens that keep the answer valid. This is why the result follows your schema every time, instead of only when the model happens to get it right.

## How to get JSON from an LLM in Python

In Python, the easiest way to write a schema is with **Pydantic**, a popular library for describing data. You write a small class, and Pydantic turns it into a JSON schema for the model and checks the answer when it comes back.

First install the libraries:

```bash
pip install ollama openai pydantic
```

This is the schema for the customer email example. `Literal` limits the issue to three allowed labels, and `None` lets the order number be empty when the email does not have one:

```python
from typing import Literal
from pydantic import BaseModel

class SupportTicket(BaseModel):
    customer_name: str
    order_number: str | None
    issue: Literal["refund", "delivery", "other"]
    urgent: bool
```

### With a free local model in Ollama

If you followed my guide to [running an LLM locally with Ollama](/blog/run-llm-locally-with-ollama/), you can try this for free on your own computer. Ollama's [structured outputs guide](https://docs.ollama.com/capabilities/structured-outputs) shows this pattern: pass the schema in the `format` setting.

```python
from ollama import chat

email = "Hi, this is Sara Ahmed. My order 48213 came broken and I need my money back before Friday."

response = chat(
    model="gemma4:e2b",
    messages=[{"role": "user", "content": f"Read this support email and fill in the ticket:\n{email}"}],
    format=SupportTicket.model_json_schema(),
    options={"temperature": 0},
)

ticket = SupportTicket.model_validate_json(response.message.content)
print(ticket.issue, ticket.urgent)
```

The last two lines turn the answer into a normal Python object, so you can use `ticket.issue` like any other value. Ollama's guide also suggests a temperature of 0 for steadier answers, and adding the schema as text in your prompt to guide the model further.

### With the OpenAI API

With the OpenAI Python library, you pass the same class as `text_format`, and the parsed object comes back in `output_parsed`. This follows OpenAI's [structured outputs guide](https://developers.openai.com/api/docs/guides/structured-outputs):

```python
from openai import OpenAI

client = OpenAI()

response = client.responses.parse(
    model="gpt-4o-mini",  # any model that supports structured outputs
    input=[
        {"role": "system", "content": "Read the support email and fill in the ticket."},
        {"role": "user", "content": email},
    ],
    text_format=SupportTicket,
)

ticket = response.output_parsed
print(ticket.customer_name, ticket.order_number)
```

Anthropic's Claude API has the same feature. Its [structured outputs docs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs) show a `parse` method that takes a Pydantic class and returns the filled object, much like the OpenAI example.

## Tips that keep structured outputs reliable

A schema stops broken JSON, but the model still has to put the right values in the right fields. These habits help:

- **Keep the schema small:** Ask only for the fields you will use. Every extra field is one more chance for a wrong value.
- **Use clear field names:** `delivery_date` tells the model more than `d2`. You can also add a short description to each field in Pydantic with `Field(description=...)`.
- **Use fixed labels:** When a value must be one of a few options, list them, as the `Literal` type does above. This stops new labels like "Refund request".
- **Allow "not found":** Let fields be empty when the text may not include them. Otherwise the model may make up a value just to fill the gap.
- **Check for stops:** An answer can still end early if the model refuses an unsafe request or runs out of length. OpenAI and Anthropic both say to check for this before you read the JSON.
- **Still validate:** Let Pydantic check the answer, and test with real examples. A valid JSON answer can still hold the wrong order number. My guide to [LLM evaluation](/blog/llm-evaluation-for-beginners/) shows how to test this on a set of examples.
- **Expect a short wait the first time:** OpenAI notes that the first request with a new schema takes longer while the schema is prepared. Later requests are fast.

If you want to go deeper, DeepLearning.AI has a short course, [Getting Structured LLM Output](https://www.deeplearning.ai/short-courses/getting-structured-llm-output), taught by two engineers from DotTxt. It runs about 80 minutes and is free to join while the platform is in beta.

## The short version

Structured outputs make an AI model answer in a shape you choose, so your code gets clean data instead of a chat reply. Asking for JSON in the prompt usually works, JSON mode makes sure the JSON is valid, and structured outputs make sure it also has the fields and types you asked for.

In Python, write a Pydantic class, pass it to the model, and read back a normal object. Keep the schema small, allow empty values, and test it on real examples.

A good first step: take one task where you copy details out of emails or documents by hand, write a four field schema for it, and try it on a local model tonight.

What would you pull out of text first if you had a tool that always gave you clean data?

## Questions people ask about structured outputs

<details><summary>What is the difference between JSON mode and structured outputs?</summary><p>JSON mode makes sure the model's answer is valid JSON, but the fields inside can be anything. Structured outputs make the answer follow a schema you give, with the exact fields, types and allowed values you defined. When both are available, structured outputs are the safer choice.</p></details>

<details><summary>Can I use structured outputs with a local model?</summary><p>Yes. Ollama supports structured outputs for local models through its <code>format</code> setting, and through the <code>response_format</code> setting of its OpenAI compatible endpoint. Ollama's guide notes that its cloud models do not support it yet.</p></details>

<details><summary>Do structured outputs stop the model from making mistakes?</summary><p>No. They make sure the answer has the right shape, not that the values are true. The model can still read the wrong order number or guess a name. Check the values, allow fields to be empty, and test the results on real examples.</p></details>

<details><summary>What is a JSON schema?</summary><p>A JSON schema is a standard way to describe what a piece of JSON should look like: which fields it has, what type each field is and which fields are required. In Python you usually do not write it by hand. Pydantic creates it from your class.</p></details>

<details><summary>Do I need Pydantic to use structured outputs?</summary><p>No, you can write the JSON schema yourself as a Python dictionary. Pydantic just saves time, because the same class creates the schema and checks the answer. In JavaScript, a library called Zod does the same job.</p></details>

Want an AI tool that reads your emails, forms or documents and saves the details for you? See my [AI chatbot development service](/services/ai-chatbot-development/) or [book a free call](/#book).
