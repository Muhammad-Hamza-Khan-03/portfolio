import fs from 'node:fs';
const origin = 'https://muhammadhamzakhan.vercel.app';
const home = origin + '/';
const who = 'Muhammad Hamza Khan';
const role = 'Full-Stack AI Engineer';
const linkedIn = 'https://www.linkedin.com/in/muhammadhamzakhan/';
const github = 'https://github.com/Muhammad-Hamza-Khan-03';
const person = {'@type':'Person','@id':home+'#person',name:who,url:home,jobTitle:role,image:home+'assets/hamza-khan-headshot.webp',worksFor:{'@type':'Organization',name:'Metaviz AI'},alumniOf:{'@type':'CollegeOrUniversity',name:'FAST-NUCES'},sameAs:[github,linkedIn],knowsAbout:['Full-stack development','Python','FastAPI','Backend engineering','Generative AI','AI integrations','Custom AI agents','Tool calling','Retrieval-augmented generation (RAG)','Workflow automation','n8n','Next.js','Machine learning','Data science']};
const faqs = [
 ["What can you build?","I build SaaS dashboards, Python backends and full-stack applications. I can add agentic AI to existing software for a specific task, such as knowledge base search, customer support automation or passing an enquiry into the next system. For the handoff, I document how the API and workflow fit the product."],
 ['Can you work with the tools we already use?','Yes. I can scope a CRM integration that captures leads from a form or chatbot, checks for duplicate contacts before creating a record, and routes the enquiry to the right person. I’ll check the available APIs and webhooks before suggesting a rebuild.'],
 ['How do you keep AI workflows reliable?','I use structured outputs when another tool needs predictable fields, and test whether the values and tool actions are correct, not just whether the response is valid JSON. In booking and CRM workflows, idempotent webhooks help prevent retries from creating duplicate records.'],
 ['How long will it take?','That depends on the scope and access to your systems. I’ll give you a timeline after we agree on what the first version needs to do.'],
 ['What will it cost?','Share your budget and what success looks like. I’ll confirm a price for the agreed scope before work starts.'],
 ["Can you integrate AI with an app we already use?","Yes. The starting point is one use case, a source of truth and clear rules for when to hand a decision to a person."],
 ["What happens if the same event arrives twice?","I define which source event represents a unique action, then check that a replay updates the same record rather than creating another."],
 ["How do you test document Q&A?","I check answerable and unanswerable questions against the source and test what happens when the search returns the wrong document."],
 ["Can you work with a remote team?","I’m based in Lahore (UTC+5). Let’s agree on meeting and handoff overlap before work starts."],
 ['What will my team get at handoff?','I’ll explain how the API or n8n workflow runs, how to check failures, and where human approval is required. For AI workflows, I can include example inputs and expected results so the team can check behavior after changes.']
];
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const schema = o=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...o}).replaceAll('<','\\u003c')+'</script>';
const css = 'dist/styles.css';
const originalCss=fs.readFileSync(css,'utf8');
const font=originalCss.match(/@import url\('([^']+)'\);/);
if (!font) throw Error('Expected font import');
fs.writeFileSync(css,originalCss.replace(font[0],'')+
'\n.faq-list{display:grid;gap:.7rem;max-width:760px}.faq-list details,.brief{border:1px solid rgba(128,145,137,.35);padding:.75rem 1rem;border-radius:.7rem}.faq-list summary{cursor:pointer;font-weight:650}.faq-list p{margin:.5rem 0 0}.brief{width:100%}.brief summary{cursor:pointer}.brief form{display:grid;gap:.6rem;margin-top:.6rem}.brief input,.brief textarea{display:block;width:100%;box-sizing:border-box;padding:.5rem;font:inherit;color:inherit;background:transparent;border:1px solid #809189;border-radius:.3rem}.brief button{cursor:pointer}.case-byline{font-size:.9rem;margin-top:.5rem}.case-faq{margin:3rem 0}.case-faq h2{margin-bottom:1rem}\n');
const analytics='<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script><script defer src="/_vercel/insights/script.js"></script>';
const fonts='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="'+escape(font[1])+'">';
const common = s=>s.replace(/<link rel="stylesheet" href="\/?styles\.css">/,fonts+'<link rel="stylesheet" href="/styles.css">').replace('</head>',analytics+'</head>').replace(/(<footer[\s\S]*?<p>).*?(<\/p>)/,'$1'+role+' · Lahore, Pakistan$2');
let idx=fs.readFileSync('dist/index.html','utf8');
const decode = s=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>');
const services=[...idx.matchAll(/<article id="(service-[0-9]+)"><h3>([^<]*)<\/h3><p>([^<]*)<\/p>/g)].map(([,id,name,description])=>({'@type':'Service','@id':home+'#'+id,name:decode(name),description:decode(description),provider:{'@id':person['@id']},url:home+'#'+id}));
if (services.length!==6 || new Set(services.map(s=>s['@id'])).size!==6) throw Error('Expected six unique service cards');
idx=common(idx)
 .replace(/<script type="application\/ld\+json">.*?<\/script>/,schema({'@graph':[{'@type':'ProfilePage','@id':home+'#profile',url:home,mainEntity:{'@id':person['@id']}},person,...services]}))
 .replace('<section id="contact"', "<section class=\"section wrap\" id=\"engineering-notes\"><div class=\"section-heading\"><h2>How I test tool-using AI</h2></div><p>A valid answer does not prove the agent called the right tool. The <a href=\"https://gist.github.com/Muhammad-Hamza-Khan-03/d285542c363eca6dc1ac461a4caaa99b\">runnable JavaScript fixture</a> matches results by call ID when results arrive out of order. No API key or model call is needed.</p><p>In a separate <a href=\"https://www.linkedin.com/feed/update/urn:li:share:7539202135566123010/\">OpenTelemetry walkthrough</a>, I explain how a trace can separate Claude model time from MCP tool time. These are engineering notes about LLMOps and observability, not a claim of operating a production observability platform.</p></section><section id=\"contact\"")
.replace('<section id="contact"', '<section class="section wrap" id="faq"><div class="section-heading"><h2>Client questions</h2></div><div class="faq-list">'+faqs.map(([q,a])=>'<details><summary>'+escape(q)+'</summary><p>'+escape(a)+'</p></details>').join('')+'</div></section><section id="contact"')
.replace('<a class="contact-secondary"', '<details class="brief"><summary>Use a project brief</summary><form id="project-brief" action="mailto:hamzakhan102003@gmail.com" method="post" enctype="text/plain"><label>Project name<input name="subject" maxlength="100" required></label><label>What should change?<textarea name="body" rows="3" maxlength="1200" required></textarea></label><button class="button outline" type="submit">Open email draft</button><small>Opens your mail app. Nothing is submitted here.</small></form></details><a class="contact-secondary"')
.replace('</body>', '<script>document.getElementById("project-brief").addEventListener("submit",function(e){e.preventDefault();const d=new FormData(this);location.href="mailto:hamzakhan102003@gmail.com?subject="+encodeURIComponent(d.get("subject"))+"&body="+encodeURIComponent(d.get("body"));});</script></body>');
fs.writeFileSync('dist/index.html',idx);
const projects=fs.readdirSync('dist/projects').filter(p=>p!=='komi-store').sort();
fs.rmSync('dist/projects/komi-store',{recursive:true,force:true});
const slugs={insightai:'A collaborative open-source Python library with CLI and notebook workflows.', 'youtube-discord':'Built a prototype that turns transcripts into drafts for Discord.',nexusdrive:'Connected ingestion, model tracking, prediction serving, and a React interface in one prototype.','elegance-shawls':'The storefront prepares a WhatsApp enquiry with the selected products. Payment is not handled on-site.','medical-qa':'Created a shared evaluation setup for comparing transformer runs.','churn-prediction':'Compared churn models and used SHAP and LIME to explain predictions.','learn-bridge':'Connected tutor discovery, booking, and messaging in a collaborative prototype.','spotify-sentimeter':'Built a prototype that analyzes lyrics with VADER and an experimental classifier.','airbnb-sentiment':'Compared review sentiment and ratings with listing revenue signals.','dashboard-dynamic':'Built a dashboard experiment with uploads, charts and AI-assisted analysis.',quill:'Separated the shopping interface from the admin panel in a storefront experiment.'};
const updated='2026-12-17';
const nexusRepos=[
 ['NexusDrive','https://github.com/Muhammad-Hamza-Khan-03/NexusDrive','Python','FastAPI service with two LightGBM models (delivery ETA regression and delay-risk classification), Redis caching and MLflow tracking.'],
 ['NexusDrive-Web-frontend','https://github.com/Muhammad-Hamza-Khan-03/NexusDrive-Web-frontend','TypeScript','React, TypeScript and Vite dashboard that requests ETA and delay-risk predictions from the NexusDrive API.'],
 ['NexusDrive-ETL-pipeline-Airflow','https://github.com/Muhammad-Hamza-Khan-03/NexusDrive-ETL-pipeline-Airflow','Python','Apache Airflow pipeline that combines delivery, weather and traffic data and writes a CSV to MinIO.']
];
const nexusFaqs=[
 ['What is NexusDrive?','NexusDrive is an open-source machine learning prototype built by Muhammad Hamza Khan. It predicts the delivery time (ETA) of a last-mile order and flags whether the order is likely to be delayed, using route distance, weather, a traffic label, area type and time of day.'],
 ['Which models does NexusDrive use?','Two LightGBM models inside scikit-learn pipelines: a regressor for the ETA and a classifier for delay risk. A FastAPI service returns both from one POST /predict call, validates requests with Pydantic and caches identical requests in Redis. MLflow records experiments locally.'],
 ['What data was NexusDrive trained on?','LaDe, a public last-mile delivery dataset from Cainiao covering five Chinese cities, and the Amazon Delivery Dataset, joined with historical hourly weather from the Open-Meteo API.'],
 ['How accurate is NexusDrive?','The training run of 8 September 2025 recorded an ETA regression MAE of 0.94, RMSE of 1.31 and R² of 0.45, and a delay classification accuracy of 79.7% with a ROC AUC of 0.91. The error units, evaluation split and baseline were not recorded, so treat these as indicative results, not a benchmark.'],
 ['Is NexusDrive production-ready?','No. It is a prototype without authentication, rate limiting, monitoring or drift checks. The model has not seen Pakistani data, so the Lahore routes in the dashboard are illustrative, and predictions are only meaningful for short urban routes of roughly 25 km or less.'],
 ['Where is the NexusDrive source code?','In three public GitHub repositories: NexusDrive (FastAPI backend and models), NexusDrive-Web-frontend (React dashboard) and NexusDrive-ETL-pipeline-Airflow (Airflow data pipeline).'],
 ['How do I run NexusDrive locally?','Clone the NexusDrive repository and run docker-compose up --build to start the API on port 8000 with Redis on port 6379. Without Docker, install requirements.txt and run uvicorn main:app. Point the dashboard at the API with VITE_API_URL and start it with npm run dev.']
];
const nexusSummary='NexusDrive is an open-source ML prototype by Muhammad Hamza Khan that predicts last-mile delivery ETA and delay risk with LightGBM models served by FastAPI, with an Airflow ETL pipeline and a React dashboard.';
for (const slug of projects) {
 const p='dist/projects/'+slug+'/index.html';
 let page=common(fs.readFileSync(p,'utf8')).replace('property="og:type" content="website"','property="og:type" content="article"');
 const canonical=origin+'/projects/'+slug+'/';
 const heading=page.match(/<h1>(.*?)<\/h1>/)?.[1];
 if (!heading) throw Error('Missing case heading '+slug);
 if(slug==='elegance-shawls') page=page.replaceAll('/assets/portfolio-share.png','/assets/elegance-shawls-share.png');
 if(slug==='insightai') page=page.replaceAll('/assets/portfolio-share.png','/assets/insightai-concept.png');
 const image=page.match(/property="og:image" content="([^"]+)"/)?.[1];
 const title=heading.replaceAll('&amp;','&');
 const result=slugs[slug];
 page=page.replace(/property="og:image:alt" content="[^"]+"/,'property="og:image:alt" content="'+escape(title)+' case study preview"')
 .replace('</head>',schema(slug==='nexusdrive'?{'@graph':[
  {'@type':'Article','@id':canonical+'#article',mainEntityOfPage:canonical,headline:'NexusDrive: delivery ETA and delay-risk prediction',description:nexusSummary,image,dateModified:updated,author:{'@type':'Person','@id':person['@id'],name:who,url:home},about:nexusRepos.map(([n,u])=>({'@id':u})),keywords:'delivery ETA prediction, delay risk classification, last-mile logistics, LightGBM, FastAPI, Redis, MLflow, Apache Airflow, React'},
  ...nexusRepos.map(([n,u,lang,d])=>({'@type':'SoftwareSourceCode','@id':u,name:n,description:d,codeRepository:u,programmingLanguage:lang,author:{'@id':person['@id']},isPartOf:{'@id':canonical+'#article'}})),
  {'@type':'FAQPage','@id':canonical+'#faq',mainEntity:nexusFaqs.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
 ]}:{'@type':'Article','@id':canonical+'#article',mainEntityOfPage:canonical,headline:title,image,dateModified:updated,author:{'@type':'Person','@id':person['@id'],name:who,url:home}})+'</head>')
 .replace('</h1>','</h1><p class="case-byline">By '+who+' · Updated <time datetime="'+updated+'">17 Dec 2026</time></p>'+(result?'<p><strong>Result:</strong> '+escape(result)+'</p>':''));
 if(slug==='nexusdrive'){
  if(!page.includes('<div class="case-repos">')) throw Error('Missing NexusDrive repo links');
  page=page.replace('<div class="case-repos">','<section class="case-faq" id="faq"><p class="eyebrow">06 / FAQ</p><h2>NexusDrive questions</h2><div class="faq-list">'+nexusFaqs.map(([q,a])=>'<details open><summary>'+escape(q)+'</summary><p>'+escape(a)+'</p></details>').join('')+'</div></section><div class="case-repos">');
 }
 fs.writeFileSync(p,page);
}
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[home,...projects.map(s=>home+'projects/'+s+'/')].map(url=>'  <url><loc>'+url+'</loc><lastmod>'+updated+'</lastmod></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync('dist/llms.txt','# '+who+'\n\n> Full-Stack AI Engineer at Metaviz AI, based in Lahore, Pakistan. BS Data Science, FAST-NUCES.\n\n## Services\n\n'+services.map(x=>'- ['+x.name+']('+x.url+'): '+x.description).join('\n')+'\n\n## Selected work\n\n- [Real Estate Platform]('+home+'projects/real-estate-platform/): AI usage metering and billing reconciliation.\n- [Craftsman Services Platform]('+home+'projects/craftsman-services-platform/): Keeping job requests through signup.\n- [B2B Travel Marketplace]('+home+'projects/b2b-travel-marketplace/): Making available inventory searchable.\n- [NexusDrive]('+home+'projects/nexusdrive/): '+nexusSummary+' Code: '+nexusRepos.map(([n,u])=>'['+n+']('+u+')').join(', ')+'.\n\n## Profiles\n\n- [Portfolio]('+home+')\n- [GitHub]('+github+')\n- [LinkedIn]('+linkedIn+')\n');
fs.writeFileSync('dist/404.html',common('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | '+who+'</title><link rel="stylesheet" href="/styles.css"></head><body><main class="section wrap"><p class="eyebrow">404</p><h1>Page not found</h1><p>This link may have moved.</p><div class="actions"><a class="button primary" href="/">Back to portfolio</a><a class="button outline" href="/#projects">See selected work</a></div></main></body></html>'));
