// Preview builds only: lets the owner compare font options by adding ?font=a, ?font=b or ?font=c to any page.
// The choice is kept while browsing the preview. The live site never loads this file.
(function () {
  var options = {
    a: { name: 'Geist + Geist Mono' },
    b: { name: 'Sora + Inter', href: 'https://fonts.googleapis.com/css2?family=Sora:wght@400..700&family=Inter:wght@400..700&display=swap',
         css: ':root{--font-display:"Sora",system-ui,sans-serif;--font-body:"Inter",system-ui,sans-serif;--font-mono:"Inter",system-ui,sans-serif}h1,h2,h3,h4{letter-spacing:-.03em}.eyebrow,.blog-eyebrow,.side-label,.post-row-topic{letter-spacing:.12em;font-weight:600}' },
    c: { name: 'Fraunces + Inter', href: 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400..700&family=Inter:wght@400..700&family=Geist+Mono:wght@400..600&display=swap',
         css: ':root{--font-display:"Fraunces",Georgia,serif;--font-body:"Inter",system-ui,sans-serif}h1,h2,h3,h4{font-weight:500;letter-spacing:-.02em}.brand{font-family:"Inter",system-ui,sans-serif}' }
  };
  var m = /[?&]font=([abc])\b/.exec(location.search);
  var pick = m ? m[1] : (sessionStorage.getItem('font-preview') || 'a');
  sessionStorage.setItem('font-preview', pick);
  var o = options[pick];
  if (o.href) {
    var link = document.createElement('link'); link.rel = 'stylesheet'; link.href = o.href; document.head.appendChild(link);
    var style = document.createElement('style'); style.textContent = o.css; document.head.appendChild(style);
  }
  function badge() {
    var b = document.createElement('div');
    b.setAttribute('aria-hidden', 'true');
    b.textContent = 'Font option ' + pick.toUpperCase() + ': ' + o.name;
    b.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:50;padding:8px 12px;border:1px solid #c4f16b;border-radius:5px;background:#101312;color:#c4f16b;font:500 12px/1.3 system-ui,sans-serif';
    document.body.appendChild(b);
  }
  if (document.body) badge(); else document.addEventListener('DOMContentLoaded', badge);
})();
