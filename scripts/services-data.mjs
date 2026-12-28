// One page per service, built by portfolio-discovery.mjs into dist/services/<slug>/.
// `card` is the id of the matching card in the home page services section.
// Keep the words plain, factual and free of dashes. Only claim work that is on the site.
export const steps = [
 ['Free call', 'You tell me what is slow or manual in your work. On the call I look at how you work today and tell you plainly whether AI or automation is worth it.'],
 ['First version', 'We start with the one step that costs you the most time today. We agree on the scope and the price, then I build one working version.'],
 ['Test and handoff', 'I test it with your real data and hand over the code, a short guide on how it runs, and notes on where a person should still approve it.']
];

export const services = [
 {
  slug: 'full-stack-web-development', group: 'Apps and backends', card: 'service-1',
  name: 'Full-stack web apps and SaaS',
  h1: 'Full-stack web app and SaaS development',
  title: 'Full-Stack Web App and SaaS Development | Muhammad Hamza Khan',
  description: 'I build full-stack web apps and SaaS dashboards with React, Next.js, Python, FastAPI and Node.js, including sign in, subscriptions and billing. Remote, from Lahore.',
  serviceType: 'Full-stack web development',
  question: 'What is a full-stack web app, and when do I need one?',
  summary: 'A full-stack web app is one app that covers both what your users see on screen and the server and database behind it. You need one when accounts, data and billing live in separate tools that do not agree. I build the whole app, from the database to the screen.',
  builds: [
   'SaaS dashboards with user accounts and roles',
   'Subscriptions and usage based billing that match what users see',
   'Admin panels and internal tools for your team',
   'Online stores, like the Elegance Shawls shop'
  ],
  work: [
   ['Real Estate Platform', '/projects/real-estate-platform/', 'Chat and billing now show the same AI usage left for each subscriber.'],
   ['Elegance Shawls', '/projects/elegance-shawls/', 'An online shawl store where orders go to WhatsApp.']
  ],
  tools: ['React', 'Next.js', 'TypeScript', 'Python', 'FastAPI', 'Node.js', 'PostgreSQL', 'Docker'],
  faqs: [
   ['Which tech stack do you use for web apps?', 'I mostly use React or Next.js for the screens and Python with FastAPI or Node.js for the backend, with PostgreSQL for data. If you already have a stack, I work in it.'],
   ['Can you add AI features to my web app?', 'Yes. I can add a chatbot or a search that answers from your own data, and connect it to your accounts and billing.'],
   ['How much does a web app cost?', 'Share your budget and goal. I confirm a price for the agreed scope before work starts.']
  ]
 },
 {
  slug: 'backend-api-integration', group: 'Apps and backends', card: 'service-2',
  name: 'Backend and API integrations',
  h1: 'Backend development and API integration',
  title: 'Backend Development and API Integration | Muhammad Hamza Khan',
  description: 'I build Python and Node.js backends and REST APIs, and connect your app to payment, CRM and booking tools with webhooks. FastAPI, PostgreSQL. Remote, from Lahore.',
  serviceType: 'Backend development and API integration',
  question: 'What is API integration?',
  summary: 'API integration means connecting two pieces of software so they share data on their own, like a website sending each new booking straight to your CRM. I build Python and Node.js backends that connect your payment, CRM and booking tools, so nobody has to copy data by hand.',
  builds: [
   'REST APIs with FastAPI or Node.js',
   'Connections to payment, CRM, form and booking tools',
   'Webhooks that keep two systems in sync',
   'Fixes for search and data flows that stopped working'
  ],
  work: [
   ['Craftsman Services Platform', '/projects/craftsman-services-platform/', 'Guest job requests now carry over when visitors sign up.'],
   ['B2B Travel Marketplace', '/projects/b2b-travel-marketplace/', 'Free vehicles, guides and stays show up in search again.']
  ],
  tools: ['Python', 'FastAPI', 'Node.js', 'SQLAlchemy', 'PostgreSQL', 'Redis', 'Docker'],
  faqs: [
   ['Can you work with the system we already have?', 'Yes. I connect your CRM, forms or booking system through their APIs before suggesting a rebuild.'],
   ['Do you use Python or Node.js?', 'Both. I use the one your team already works with. For new backends I usually choose Python with FastAPI.'],
   ['What do we get at handoff?', 'Working code, a short guide on how it runs and how to check problems, and notes on where a person should approve.']
  ]
 },
 {
  slug: 'ai-agents-and-rag', group: 'AI', card: 'service-3',
  name: 'AI agents and RAG',
  h1: 'AI agent and RAG development',
  title: 'AI Agent and RAG Development | Muhammad Hamza Khan',
  description: 'I build AI agents and RAG apps that answer from your own documents and do simple tasks in your tools, and pass anything unclear to a person. OpenAI, Claude and Gemini.',
  serviceType: 'AI agent and RAG development',
  question: 'What is RAG, and how is an AI agent different?',
  summary: 'RAG lets an AI look up answers in your own documents before it replies, so it answers from your information instead of guessing. An AI agent goes one step further and can do simple tasks in your tools, like looking up an order or creating a ticket. I build both, and they pass anything unclear to a person.',
  builds: [
   'Search and answers over your own documents (RAG)',
   'Agents that use your tools, like looking up an order or creating a ticket',
   'Multi agent apps that turn a question into data analysis and charts',
   'Tests that check the agent called the right tool'
  ],
  work: [
   ['InsightAI', '/projects/insightai/', 'Ask a data question in plain English and AI agents work out the answer.'],
   ['YouTube to Discord', '/projects/youtube-discord/', 'A LangGraph prototype that turns YouTube videos into short write ups.'],
   ['Hazen.ai', '/#experience', 'Worked on a multi agent app that turns traffic questions into charts.']
  ],
  tools: ['OpenAI API', 'Claude API', 'Gemini API', 'RAG', 'Tool calling', 'LangGraph', 'Python'],
  faqs: [
   ['What is RAG?', 'RAG stands for retrieval augmented generation. The AI first finds the right parts of your documents, then answers from them, so its answers stay close to your own information.'],
   ['How do you test an AI agent?', 'Before your AI agent goes live, I check that it used the right tool and the right data, not only that the answer sounds right.'],
   ['What happens when the AI is not sure?', 'It passes the question to a person on your team instead of guessing.']
  ]
 },
 {
  slug: 'workflow-automation', group: 'Automation and data', card: 'service-4',
  name: 'Workflow automation',
  h1: 'Workflow automation with n8n',
  title: 'Workflow Automation with n8n and AI | Muhammad Hamza Khan',
  description: 'I automate repeated work like enquiries, lead routing and keeping records in sync, using n8n, webhooks and the OpenAI API. Remote automation engineer in Lahore.',
  serviceType: 'Workflow automation',
  question: 'What is workflow automation?',
  summary: 'Workflow automation means letting software do the repeated steps your team does by hand, like copying each new enquiry from email into a sheet and your CRM. I set these up with n8n and custom code, so new leads are routed and records stay in sync.',
  builds: [
   'Enquiries from a form or chat sent to the right person or sheet',
   'Lead routing between your forms and your CRM',
   'Records kept in sync between two tools',
   'AI steps inside a workflow, like sorting or summarising a message'
  ],
  work: [
   ['Haramain Travels', '/#experience', 'Built an Umrah travel chatbot that customers used, finding matching packages with n8n, PostgreSQL and the OpenAI API.']
  ],
  tools: ['n8n', 'Webhooks', 'OpenAI API', 'PostgreSQL', 'Python'],
  faqs: [
   ['What is n8n?', 'n8n is a workflow tool that connects your apps and runs steps for you, similar to Zapier, and it can run on your own server.'],
   ['Which task should we automate first?', 'The step your team repeats most and that fails most often today. Fixing that one first shows quickly whether automation pays off.'],
   ['Will a person still check things?', 'Yes. I mark the steps where a person should approve before anything is sent.']
  ]
 },
 {
  slug: 'ai-chatbot-development', group: 'AI', card: 'service-5',
  name: 'AI chatbots',
  h1: 'AI chatbot development for websites',
  title: 'AI Chatbot Development for Websites | Muhammad Hamza Khan',
  description: 'I build website chatbots that answer from your own information and hand hard questions to your team. OpenAI API, RAG, n8n. English, Roman Urdu and Urdu. Remote, from Lahore.',
  serviceType: 'AI chatbot development',
  question: 'What can an AI chatbot do on my website?',
  summary: 'An AI chatbot answers your visitors\' common questions right away, using your own information like your services, prices and policies. When a question is hard or unclear, it hands the chat to your team. I build website chatbots like this and connect them to the tools you already use.',
  builds: [
   'A chatbot that answers from your own pages, prices and FAQs',
   'Product or package suggestions from your catalogue',
   'A handoff to your team when a question is hard',
   'Chat in English, Roman Urdu or Urdu'
  ],
  work: [
   ['Haramain Travels', '/#experience', 'An Umrah travel chatbot that customers used to find matching packages.'],
   ['Elegance Shawls', '/projects/elegance-shawls/', 'A shopping assistant that suggests shawls and takes questions in English, Roman Urdu or Urdu.']
  ],
  tools: ['OpenAI API', 'RAG', 'n8n', 'PostgreSQL', 'Next.js'],
  faqs: [
   ['Will the chatbot make things up?', 'I set it to answer only from your own information and to pass questions it cannot answer to your team.'],
   ['Do I need a new website for a chatbot?', 'No. A chatbot is usually added to your current site with a small script.'],
   ['Can it answer in Urdu?', 'Yes. The Elegance Shawls assistant takes questions in English, Roman Urdu or Urdu.']
  ]
 },
 {
  slug: 'machine-learning-and-data', group: 'Automation and data', card: 'service-6',
  name: 'Machine learning and data',
  h1: 'Machine learning and data science',
  title: 'Machine Learning and Data Science Services | Muhammad Hamza Khan',
  description: 'I turn business data into predictions, like which customers may leave or how long a delivery will take. Python, scikit-learn, Airflow, MLflow, FastAPI. Remote, from Lahore.',
  serviceType: 'Machine learning and data science',
  question: 'How can machine learning help my business?',
  summary: 'Machine learning finds patterns in your past data and uses them to make predictions, like which customers may leave or which deliveries may be late. I turn your data into predictions your team can act on.',
  builds: [
   'Churn prediction that shows which customers may leave and why',
   'Delivery time and delay risk prediction',
   'Data pipelines that collect and clean data on a schedule',
   'A prediction API and dashboard your team can use'
  ],
  work: [
   ['NexusDrive', '/projects/nexusdrive/', 'Predicts delivery time and delay risk, with a data pipeline, ML API and dashboard.'],
   ['E-commerce Churn Prediction', '/projects/churn-prediction/', 'Predicts which customers may leave and explains why.']
  ],
  tools: ['Python', 'scikit-learn', 'XGBoost', 'LightGBM', 'Airflow', 'MLflow', 'FastAPI'],
  faqs: [
   ['How much data do I need?', 'It depends on the question. On a free call I look at what you have and tell you whether a model would help.'],
   ['Can I see why the model made a prediction?', 'Yes. I can show which factors mattered most, as in the churn project, which uses SHAP.'],
   ['Can the model run inside our app?', 'Yes. I serve it through an API, so your app or dashboard can ask it for a prediction.']
  ]
 }
];
