import fs from 'node:fs';
import {services as servicePages, steps as serviceSteps} from './services-data.mjs';
const origin = 'https://muhammadhamzakhan.vercel.app';
const home = origin + '/';
const who = 'Muhammad Hamza Khan';
const role = 'Full-Stack AI & Automation Engineer';
const linkedIn = 'https://www.linkedin.com/in/muhammadhamzakhan/';
const github = 'https://github.com/Muhammad-Hamza-Khan-03';
const booking = 'https://cal.com/hamza-khan-nubzsy/consultation';
const person = {'@type':'Person','@id':home+'#person',name:who,url:home,jobTitle:role,image:home+'assets/hamza-khan-headshot.webp',worksFor:{'@type':'Organization',name:'Metaviz AI'},sameAs:[github,linkedIn,booking],knowsAbout:['Full-stack development','Python','FastAPI','Backend engineering','Generative AI','AI integrations','Custom AI agents','Tool calling','Retrieval-augmented generation (RAG)','Workflow automation','n8n','Next.js','Machine learning','Data science']};
// The business side of the same person, so AI answers and search can link the services to her.
const business = {'@type':'ProfessionalService','@id':home+'#business',name:who+', Full-Stack AI & Automation Engineer',url:home,image:home+'assets/hamza-khan-headshot.webp',description:'Full-stack web apps, Python backends, AI agents, RAG, AI chatbots, workflow automation and machine learning, built by '+who+'. Works remotely from Lahore, Pakistan.',founder:{'@id':home+'#person'},address:{'@type':'PostalAddress',addressLocality:'Lahore',addressCountry:'PK'},areaServed:'Worldwide',availableLanguage:['English','Urdu'],sameAs:[github,linkedIn,booking],potentialAction:{'@type':'ReserveAction',name:'Book a free call',target:booking}};
const faqs = [
 ['What can you build?','Web apps, Python backends, AI chatbots, RAG apps, AI agents and workflow automation.'],
 ['Can you work with the tools we already use?','Yes. I connect your CRM, forms or booking system through their APIs before suggesting a rebuild.'],
 ['How long will it take?','It depends on the scope. I give you a timeline once we agree on the first version.'],
 ['What will it cost?','Share your budget and goal. I confirm a price for the agreed scope before work starts.'],
 ['Can you work with a remote team?','Yes. I am in Lahore (UTC+5), and we agree on meeting times before work starts.'],
 ['What do we get at handoff?','Working code, a short guide on how it runs and how to check problems, and notes on where a person should approve.']
];
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const schema = o=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...o}).replaceAll('<','\\u003c')+'</script>';
const css = 'dist/styles.css';
const originalCss=fs.readFileSync(css,'utf8');
const font=originalCss.match(/@import url\('([^']+)'\);/);
fs.writeFileSync(css,(font?originalCss.replace(font[0],''):originalCss)+
'\n.faq-list{display:grid;gap:.7rem;max-width:760px}.faq-list details,.brief{border:1px solid rgba(122,102,85,.35);padding:.75rem 1rem;border-radius:.7rem}.faq-list summary{cursor:pointer;font-weight:650}.faq-list p{margin:.5rem 0 0}.brief{width:100%}.brief summary{cursor:pointer}.brief form{display:grid;gap:.6rem;margin-top:.6rem}.brief input,.brief textarea{display:block;width:100%;box-sizing:border-box;padding:.5rem;font:inherit;color:inherit;background:transparent;border:1px solid #7a6655;border-radius:.3rem}.brief button{cursor:pointer}.case-byline{font-size:.9rem;margin-top:.5rem}.case-faq{margin:3rem 0}.case-faq h2{margin-bottom:1rem}\n');
const analytics='<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script><script defer src="/_vercel/insights/script.js"></script>';
// The site uses Segoe UI where it is installed and the free Selawik font
// (self-hosted, see styles.css) everywhere else, so no font service is needed.
const fonts=font?'<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="'+escape(font[1])+'">':'';
const common = s=>s.replace(/<link rel="stylesheet" href="\/?styles\.css">/,fonts+'<link rel="stylesheet" href="/styles.css">').replace('</head>',analytics+'</head>').replace(/(<footer[\s\S]*?<p>).*?(<\/p>)/,'$1'+escape(role)+' · Lahore, Pakistan$2');
let idx=fs.readFileSync('dist/index.html','utf8');
const decode = s=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&lt;','<').replaceAll('&gt;','>');
const services=[...idx.matchAll(/<article id="(service-[0-9]+)"><h3>([^<]*)<\/h3><p>([^<]*)<\/p>/g)].map(([,id,name,description])=>({'@type':'Service','@id':home+'#'+id,name:decode(name),description:decode(description),provider:{'@id':person['@id']},url:home+'services/'+servicePages.find(x=>x.card===id).slug+'/'}));
if (services.length!==6 || new Set(services.map(s=>s['@id'])).size!==6) throw Error('Expected six unique service cards');
idx=common(idx)
 .replace(/<script type="application\/ld\+json">.*?<\/script>/,schema({'@graph':[{'@type':'ProfilePage','@id':home+'#profile',url:home,mainEntity:{'@id':person['@id']}},person,{...business,hasOfferCatalog:{'@type':'OfferCatalog',name:'Services',itemListElement:services.map(x=>({'@type':'Offer',itemOffered:{'@id':x['@id']}}))}},...services]}))
.replace('<section id="contact"', '<section class="section wrap" id="faq"><div class="section-heading"><h2>Client questions (FAQ)</h2></div><div class="faq-list">'+faqs.map(([q,a])=>'<details><summary>'+escape(q)+'</summary><p>'+escape(a)+'</p></details>').join('')+'</div></section><section id="contact"')
;
fs.writeFileSync('dist/index.html',idx);
const projects=fs.readdirSync('dist/projects').filter(p=>p!=='komi-store').sort();
fs.rmSync('dist/projects/komi-store',{recursive:true,force:true});
const slugs={insightai:'A collaborative open-source Python library with CLI and notebook workflows.', 'youtube-discord':'Built a prototype that turns transcripts into drafts for Discord.',nexusdrive:'Connected ingestion, model tracking, prediction serving, and a React interface in one prototype.','elegance-shawls':'The storefront prepares a WhatsApp enquiry with the selected products. Payment is not handled on-site.','medical-qa':'Built a BERT chatbot on MedQuAD that shows the source of each answer and declines off-topic questions.','churn-prediction':'Compared churn models and used SHAP and LIME to explain predictions.','learn-bridge':'Connected tutor discovery, booking, and messaging in a collaborative prototype.','spotify-sentimeter':'Built a prototype that analyzes lyrics with VADER and an experimental classifier.','airbnb-sentiment':'Compared review sentiment and ratings with listing revenue signals.','dashboard-dynamic':'Built a dashboard experiment with uploads, charts and AI-assisted analysis.',quill:'Separated the shopping interface from the admin panel in a storefront experiment.'};
const updated='2026-12-24';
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
 .replace('</h1>','</h1><p class="case-byline">By '+who+' · Updated <time datetime="'+updated+'">24 Dec 2026</time></p>');
 if(slug==='nexusdrive'){
  if(!page.includes('<div class="case-repos">')) throw Error('Missing NexusDrive repo links');
  page=page.replace('<div class="case-repos">','<section class="case-faq" id="faq"><h2>NexusDrive questions (FAQ)</h2><div class="faq-list">'+nexusFaqs.map(([q,a])=>'<details><summary>'+escape(q)+'</summary><p>'+escape(a)+'</p></details>').join('')+'</div></section><div class="case-repos">');
 }
 fs.writeFileSync(p,page);
}

// One page per service, so each service can be found in search on its own.
const serviceArt=Object.fromEntries([...idx.matchAll(/<article id="(service-[0-9]+)">[\s\S]*?<figure class="offer-art" aria-hidden="true">([\s\S]*?)<\/figure>/g)].map(([,id,svg])=>[id,svg]));
const caseHead=fs.readFileSync('dist/projects/real-estate-platform/index.html','utf8');
const navHtml=caseHead.match(/<a class="skip"[\s\S]*?<\/header>/)[0];
const footHtml=caseHead.match(/<footer[\s\S]*?<\/footer>/)[0];
fs.rmSync('dist/services',{recursive:true,force:true});
for (const [i,sv] of servicePages.entries()){
 const url=home+'services/'+sv.slug+'/';
 const art=serviceArt[sv.card]; if(!art) throw Error('Missing art for '+sv.card);
 const others=servicePages.filter(x=>x!==sv);
 const next=servicePages[(i+1)%servicePages.length];
 const graph={'@graph':[
  {'@type':'Service','@id':url+'#service',name:sv.h1,serviceType:sv.serviceType,description:sv.description,url,provider:{'@id':person['@id']},brand:{'@id':business['@id']},areaServed:'Worldwide',availableChannel:{'@type':'ServiceChannel',serviceUrl:url,availableLanguage:['English','Urdu']}},
  {...person},
  {...business},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Portfolio',item:home},{'@type':'ListItem',position:2,name:'Services',item:home+'#solutions'},{'@type':'ListItem',position:3,name:sv.name,item:url}]},
  {'@type':'FAQPage','@id':url+'#faq',mainEntity:[[sv.question,sv.summary],...sv.faqs].map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}
 ]};
 const img=home+'assets/portfolio-share.png';
 const head='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f2ede7"><title>'+escape(sv.title)+'</title><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="stylesheet" href="/styles.css"><meta name="robots" content="index,follow"><meta name="description" content="'+escape(sv.description)+'"><link rel="canonical" href="'+url+'"><meta property="og:title" content="'+escape(sv.title)+'"><meta property="og:description" content="'+escape(sv.description)+'"><meta property="og:url" content="'+url+'"><meta property="og:type" content="website"><meta property="og:site_name" content="'+who+'"><meta property="og:image" content="'+img+'"><meta property="og:image:alt" content="'+escape(sv.h1)+' by '+who+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+escape(sv.title)+'"><meta name="twitter:description" content="'+escape(sv.description)+'"><meta name="twitter:image" content="'+img+'">'+schema(graph)+'<script>if(window.matchMedia&&matchMedia("(prefers-reduced-motion: no-preference)").matches)document.documentElement.classList.add("motion")</script></head><body>';
 const body=navHtml+'<main id="main" class="wrap case-main service-page"><a class="back-link" href="/#solutions">← All services</a>'
  +'<section class="case-intro service-intro"><div><p class="eyebrow">SERVICE</p><h1>'+escape(sv.h1)+'</h1><h2 class="service-q">'+escape(sv.question)+'</h2><p class="case-summary">'+escape(sv.summary)+'</p><div class="actions"><a class="button primary" href="/#book">Book a free call</a><a class="button outline" href="#work">See my work</a></div></div><figure class="service-art" aria-hidden="true">'+art+'</figure></section>'
  +'<div class="case-sections service-sections"><section><h2>What I can build</h2><ul class="service-list">'+sv.builds.map(b=>'<li>'+escape(b)+'</li>').join('')+'</ul></section>'
  +'<section id="work"><h2>Work I have done</h2><ul class="service-work">'+sv.work.map(([n,u,d])=>'<li><a href="'+u+'">'+escape(n)+'</a><span>'+escape(d)+'</span></li>').join('')+'</ul></section>'
  +'<section><h2>How we work together</h2><ol class="service-steps">'+serviceSteps.map(([t,d])=>'<li><strong>'+escape(t)+'</strong><span>'+escape(d)+'</span></li>').join('')+'</ol></section>'
  +'<section><h2>Tools I use</h2><div class="tags">'+sv.tools.map(t=>'<span>'+escape(t)+'</span>').join('')+'</div></section></div>'
  +'<section class="case-faq" id="faq"><h2>Questions about '+escape(sv.name.charAt(0).toLowerCase()+sv.name.slice(1)).replace('aI','AI')+'</h2><div class="faq-list">'+sv.faqs.map(([q,a])=>'<details><summary>'+escape(q)+'</summary><p>'+escape(a)+'</p></details>').join('')+'</div></section>'
  +'<section class="service-others" aria-label="Other services"><h2>Other services</h2><ul>'+others.map(o=>'<li><a href="/services/'+o.slug+'/">'+escape(o.name)+'</a></li>').join('')+'</ul></section>'
  +'<nav class="case-next" aria-label="Service navigation"><a href="/#solutions">All services</a><a href="/services/'+next.slug+'/">Next: '+escape(next.name)+' →</a></nav>'
  +'<p class="case-cta">Not sure this is what you need? <a href="/#book">Book a free call</a> and I will tell you what would help.</p></main>'+footHtml+'<script src="/motion.js" defer></script></body></html>';
 fs.mkdirSync('dist/services/'+sv.slug,{recursive:true});
 fs.writeFileSync('dist/services/'+sv.slug+'/index.html',common(head+body));
}
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[home,...servicePages.map(x=>home+'services/'+x.slug+'/'),...projects.map(s=>home+'projects/'+s+'/')].map(url=>'  <url><loc>'+url+'</loc><lastmod>'+updated+'</lastmod></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync('dist/llms.txt','# '+who+'\n\n> '+who+' is a Full-Stack AI & Automation Engineer at Metaviz AI, based in Lahore, Pakistan, and works with clients remotely. She builds full-stack web apps, Python backends, AI agents, RAG apps, AI chatbots, workflow automation and machine learning models. You can book a free 30 minute call at '+booking+'\n\n## Services\n\n'+servicePages.map(x=>'- ['+x.name+']('+home+'services/'+x.slug+'/): '+x.question+' '+x.summary).join('\n')+'\n\n## Selected work\n\n- [Real Estate Platform]('+home+'projects/real-estate-platform/): AI usage metering and billing reconciliation.\n- [Craftsman Services Platform]('+home+'projects/craftsman-services-platform/): Keeping job requests through signup.\n- [B2B Travel Marketplace]('+home+'projects/b2b-travel-marketplace/): Making available inventory searchable.\n- [NexusDrive]('+home+'projects/nexusdrive/): '+nexusSummary+' Code: '+nexusRepos.map(([n,u])=>'['+n+']('+u+')').join(', ')+'.\n\n## Profiles\n\n- [Portfolio]('+home+')\n- [GitHub]('+github+')\n- [LinkedIn]('+linkedIn+')\n- [Book a free call]('+booking+')\n');
fs.writeFileSync('dist/404.html',common('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | '+who+'</title><link rel="stylesheet" href="/styles.css"></head><body><main class="section wrap"><p class="eyebrow">404</p><h1>Page not found</h1><p>This link may have moved.</p><div class="actions"><a class="button primary" href="/">Back to portfolio</a><a class="button outline" href="/#projects">See selected work</a></div></main></body></html>'));
