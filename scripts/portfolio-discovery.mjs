import fs from 'node:fs';
const origin = 'https://muhammadhamzakhan.vercel.app';
const home = origin + '/';
const who = 'Muhammad Hamza Khan';
const role = 'Full-Stack AI Engineer';
const pageTitle = who + ' | ' + role + ' for SaaS';
const pageDescription = 'Muhammad Hamza Khan builds SaaS apps, Python and FastAPI backends, and AI integrations, including custom AI agents, n8n automation, and CRM workflows.';
const linkedIn = 'https://www.linkedin.com/in/muhammadhamzakhan/';
const github = 'https://github.com/Muhammad-Hamza-Khan-03';
const person = {'@type':'Person','@id':home+'#person',name:who,url:home,jobTitle:role,image:home+'assets/hamza-khan-headshot.webp',worksFor:{'@type':'Organization',name:'Metaviz AI'},alumniOf:{'@type':'CollegeOrUniversity',name:'FAST-NUCES'},sameAs:[github,linkedIn],knowsAbout:['SaaS development','Python','FastAPI','Backend API development','AI integrations','Custom AI agents','Tool calling','Model Context Protocol (MCP)','Retrieval-augmented generation (RAG)','Workflow automation','n8n','Next.js']};
const faqs = [
 ['What can you build?','I build SaaS apps and Python APIs, connect existing tools, and add AI where it helps. That can mean a custom agent, a chatbot, a voice agent, or an automated handoff.'],
 ['Can you work with the tools we already use?','Yes. I can scope a CRM integration that captures leads from a form or chatbot, checks for duplicate contacts before creating a record, and routes the enquiry to the right person. I’ll check the available APIs and webhooks before suggesting a rebuild.'],
 ['How do you keep AI workflows reliable?','I use structured outputs when another tool needs predictable fields, and test whether the values and tool actions are correct, not just whether the response is valid JSON. In booking and CRM workflows, idempotent webhooks help prevent retries from creating duplicate records.'],
 ['How long will it take?','That depends on the scope and access to your systems. I’ll give you a timeline after we agree on what the first version needs to do.'],
 ['What will it cost?','Share your budget and what success looks like. I’ll confirm a price for the agreed scope before work starts.'],
 ['What time zone do you work in?','I’m in Lahore (UTC+5). We can agree on overlapping hours for calls and demos before starting.'],
 ['What will my team get at handoff?','I’ll explain how the API or n8n workflow runs, how to check failures, and where human approval is required. For AI workflows, I can include example inputs and expected results so the team can check behavior after changes.']
];
const escape = s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const schema = o=>'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',...o}).replaceAll('<','\\u003c')+'</script>';
const css = 'dist/styles.css';
const originalCss=fs.readFileSync(css,'utf8');
const font=originalCss.match(/@import url\('([^']+)'\);/);
if (!font) throw Error('Expected font import');
fs.writeFileSync(css,originalCss.replace(font[0],'')+
'\n.faq-list{display:grid;gap:.7rem;max-width:760px}.faq-list details,.brief{border:1px solid rgba(128,145,137,.35);padding:.75rem 1rem;border-radius:.7rem}.faq-list summary{cursor:pointer;font-weight:650}.faq-list p{margin:.5rem 0 0}.brief{width:100%}.brief summary{cursor:pointer}.brief form{display:grid;gap:.6rem;margin-top:.6rem}.brief input,.brief textarea{display:block;width:100%;box-sizing:border-box;padding:.5rem;font:inherit;color:inherit;background:transparent;border:1px solid #809189;border-radius:.3rem}.brief button{cursor:pointer}.case-byline{font-size:.9rem;margin-top:.5rem}\n');
const analytics='<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script><script defer src="/_vercel/insights/script.js"></script>';
const fonts='<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="'+escape(font[1])+'">';
const common = s=>s.replace(/<link rel="stylesheet" href="\/?styles\.css">/,fonts+'<link rel="stylesheet" href="/styles.css">').replace('</head>',analytics+'</head>').replace(/(<footer[\s\S]*?<p>).*?(<\/p>)/,'$1'+role+' · Lahore, Pakistan$2');
let idx=fs.readFileSync('dist/index.html','utf8')
 .replace('Backend &amp; APIs','Backend API development')
 .replace('FastAPI · Node.js · APIs','Python · FastAPI · Node.js')
 .replace('RAG · Tool calling · AI integrations','RAG · Tool calling · MCP');
[["Build a product with sign-in, dashboards and billing.","Build SaaS features with sign-in, dashboards and subscription billing. For AI features with limits, use AI usage metering to keep what customers see in sync with billing."],["Build APIs that let your apps share data reliably.","Connect apps through REST APIs and webhook integrations. I build Python and FastAPI backends for authentication, third-party API integration and data sync."],["Add document search or an agent that uses approved tools and asks for review when needed.","Add document Q&A with retrieval-augmented generation (RAG), or build custom AI agents that use approved tools through tool calling and ask for human review before sensitive actions."],["Route enquiries and bookings using rules for predictable steps and AI for free text.","Use n8n for lead intake and routing, CRM integration or booking workflow automation. Rules handle predictable steps. AI helps extract details from free text, with human review when it is unclear."],["Answer common questions, collect details and hand off to a person when needed.","Automate routine customer support with an AI chatbot or prototype a voice agent that collects details and hands off to a person when it cannot help."],["n8n · Webhooks · Human review","n8n · CRM integration · Human handoff"],["I helped match the AI usage shown in chat to billing records and tested what happens when streamed replies hit the limit.","I worked on AI usage metering so the allowance shown in chat matched billing records, and tested what happens when streamed replies hit the limit."]].forEach(([before,after])=>{
 if (!idx.includes(before)) throw Error('Missing copy target: '+before);
 idx=idx.replace(before,()=>escape(after));
});
const services=[...idx.matchAll(/<article><h3>(.*?)<\/h3><p>(.*?)<\/p><p class="offer-stack">/g)].map(([,name,description],i)=>({'@type':'Service','@id':home+'#service-'+(i+1),name:name.replaceAll('&amp;','&'),description,provider:{'@id':person['@id']},url:home+'#service-'+(i+1)}));
if (services.length!==5) throw Error('Expected five service cards');
let si=0;
idx=idx.replace(/<article>(?=<h3>[^<]+<\/h3><p>[^<]+<\/p><p class="offer-stack">)/g,()=>'<article id="service-'+(++si)+'">');
idx=common(idx).replaceAll(who+' | SaaS, Backend &amp; AI Engineering',escape(pageTitle))
.replace(/(<meta (?:name="description"|property="og:description"|name="twitter:description") content=")[^"]*(")/g,(_,prefix,suffix)=>prefix+escape(pageDescription)+suffix)
.replace('<span class="hero-name">Full-Stack AI Engineer</span> ','')
.replace(/<h1 class="solution-headline">.*?<\/h1>/,'<h1 class="solution-headline">Full-Stack <span>AI Engineer</span></h1>')
.replace('Build a product, connect your tools, or add AI to a workflow your team already uses.','I build SaaS apps and Python backends with FastAPI. I add AI integrations to existing products and automate how leads, bookings and support requests move between tools.')
.replace('Lead Developer / Full-Stack AI Engineer',role)
.replace(/<script type="application\/ld\+json">.*?<\/script>/,schema({'@graph':[person,...services,{'@type':'FAQPage','@id':home+'#faq',mainEntity:faqs.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}]}))
.replace('<section id="contact"', '<section class="section wrap" id="engineering-notes"><div class="section-heading"><h2>AI engineering notes</h2></div><p>How I think about LLMOps: use AI evaluation and agent tool-call regression tests to catch behavior changes, and use AI observability to diagnose what happened in a real request.</p><p><a href="https://gist.github.com/Muhammad-Hamza-Khan-03/d285542c363eca6dc1ac461a4caaa99b">Runnable tool-call example</a>: match results by call ID, even when tools share a name or results arrive out of order. <a href="https://www.linkedin.com/feed/update/urn:li:share:7539202135566123010/">OpenTelemetry tracing for Claude</a>: see where model time ends and MCP tool time begins.</p></section><section id="contact"')
.replace('<section id="contact"', '<section class="section wrap" id="faq"><div class="section-heading"><h2>Client questions</h2></div><div class="faq-list">'+faqs.map(([q,a])=>'<details><summary>'+escape(q)+'</summary><p>'+escape(a)+'</p></details>').join('')+'</div></section><section id="contact"')
.replace('<a class="contact-secondary"', '<details class="brief"><summary>Use a project brief</summary><form id="project-brief" action="mailto:hamzakhan102003@gmail.com" method="post" enctype="text/plain"><label>Project name<input name="subject" maxlength="100" required></label><label>What should change?<textarea name="body" rows="3" maxlength="1200" required></textarea></label><button class="button outline" type="submit">Open email draft</button><small>Opens your mail app. Nothing is submitted here.</small></form></details><a class="contact-secondary"')
.replace('</body>', '<script>document.getElementById("project-brief").addEventListener("submit",function(e){e.preventDefault();const d=new FormData(this);location.href="mailto:hamzakhan102003@gmail.com?subject="+encodeURIComponent(d.get("subject"))+"&body="+encodeURIComponent(d.get("body"));});</script></body>');
fs.writeFileSync('dist/index.html',idx);
const projects=fs.readdirSync('dist/projects').filter(p=>p!=='komi-store').sort();
fs.rmSync('dist/projects/komi-store',{recursive:true,force:true});
const slugs={insightai:'Shipped an open-source Python library with CLI and notebook workflows.', 'youtube-discord':'Built a prototype that turns transcripts into drafts for Discord.',nexusdrive:'Connected ingestion, model tracking, prediction serving, and a React interface in one prototype.','elegance-shawls':'The storefront prepares a WhatsApp enquiry with the selected products. Payment is not handled on-site.','medical-qa':'Created a shared evaluation setup for comparing transformer runs.','churn-prediction':'Compared churn models and used SHAP and LIME to explain predictions.','learn-bridge':'Connected tutor discovery, booking, and messaging in a collaborative prototype.','spotify-sentimeter':'Built a prototype that analyzes lyrics with VADER and an experimental classifier.','airbnb-sentiment':'Compared review sentiment and ratings with listing revenue signals.','dashboard-dynamic':'Built a dashboard experiment with uploads, charts and AI-assisted analysis.',quill:'Separated the shopping interface from the admin panel in a storefront experiment.'};
const updated='2026-12-17';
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
 .replace('</head>',schema({'@type':'Article','@id':canonical+'#article',mainEntityOfPage:canonical,headline:title,image,dateModified:updated,author:{'@type':'Person','@id':person['@id'],name:who,url:home}})+'</head>')
 .replace('</h1>','</h1><p class="case-byline">By '+who+' · Updated <time datetime="'+updated+'">17 Dec 2026</time></p>'+(result?'<p><strong>Result:</strong> '+escape(result)+'</p>':''));
 fs.writeFileSync(p,page);
}
fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+[home,...projects.map(s=>home+'projects/'+s+'/')].map(url=>'  <url><loc>'+url+'</loc><lastmod>'+updated+'</lastmod></url>').join('\n')+'\n</urlset>\n');
fs.writeFileSync('dist/llms.txt','# '+who+'\n\n> Full-Stack AI Engineer at Metaviz AI, based in Lahore, Pakistan. BS Data Science, FAST-NUCES.\n\n## Services\n\n'+services.map(x=>'- ['+x.name+']('+x.url+'): '+x.description).join('\n')+'\n\n## Selected work\n\n- [Real Estate Platform]('+home+'projects/real-estate-platform/): AI usage metering and billing reconciliation.\n- [Craftsman Services Platform]('+home+'projects/craftsman-services-platform/): Keeping job requests through signup.\n- [B2B Travel Marketplace]('+home+'projects/b2b-travel-marketplace/): Making available inventory searchable.\n- [NexusDrive]('+home+'projects/nexusdrive/): Delivery ETA and risk prototype.\n\n## Profiles\n\n- [Portfolio]('+home+')\n- [GitHub]('+github+')\n- [LinkedIn]('+linkedIn+')\n');
fs.writeFileSync('dist/404.html',common('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page not found | '+who+'</title><link rel="stylesheet" href="/styles.css"></head><body><main class="section wrap"><p class="eyebrow">404</p><h1>Page not found</h1><p>This link may have moved.</p><div class="actions"><a class="button primary" href="/">Back to portfolio</a><a class="button outline" href="/#projects">See selected work</a></div></main></body></html>'));
