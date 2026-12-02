(()=>{
 const $=s=>document.querySelector(s),page=document.body.dataset.page,kind=document.body.dataset.kind;
 const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
 const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch{}};
 const dialog=$('#search-dialog'),input=$('#search-input'),results=$('#search-results');
 function openSearch(){if(!dialog.open)dialog.showModal();input.focus();}
 document.querySelectorAll('.search-trigger,#search-top').forEach(b=>b.addEventListener('click',openSearch));
 $('#search-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&!e.target.isContentEditable){e.preventDefault();openSearch();}if(e.key==='Escape'){if(dialog.open){e.preventDefault();dialog.close();}closeNav();}});
 let searchTimer;
 input.addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(search,100);});
 function search(){
  const q=input.value.trim().toLowerCase(),parts=q.split(/\s+/).filter(Boolean);results.replaceChildren();
  if(!q){$('#search-status').textContent='搜索正文、例题和独立解析。';return;}
  const matches=(window.TEXTBOOK_SEARCH||[]).map(e=>{const title=e.title.toLowerCase(),text=e.text.toLowerCase();return {...e,score:parts.every(p=>title.includes(p)||text.includes(p))?parts.reduce((s,p)=>s+(title.includes(p)?8:1),0):0};}).filter(e=>e.score).sort((a,b)=>b.score-a.score);
  $('#search-status').textContent=matches.length?`找到 ${matches.length} 处，显示前 ${Math.min(matches.length,40)} 条。`:'没有找到相关内容，试试更短的关键词或完整题号。';
  for(const m of matches.slice(0,40)){
   const a=document.createElement('a');a.className='search-result';a.href=m.url;
   const caption=document.createElement('small');caption.textContent=m.chapter+(m.kind==='answer'?' · 解析':'');
   const title=document.createElement('strong');title.textContent=m.title;
   const snippet=document.createElement('p');const pos=m.text.toLowerCase().indexOf(parts[0]);const start=Math.max(0,pos-35);snippet.textContent=(start?'…':'')+m.text.slice(start,start+150)+'…';
   a.append(caption,title,snippet);results.append(a);
  }
 }
 const menu=$('#menu-toggle'),scrim=$('.nav-scrim');
 const sidebar=$('#sidebar'),small=window.matchMedia('(max-width:800px)');
 function syncNavFocus(){sidebar.inert=small.matches&&!document.body.classList.contains('nav-open');}
 small.addEventListener('change',syncNavFocus);syncNavFocus();
 function closeNav(){if(sidebar.contains(document.activeElement)&&small.matches)menu.focus();document.body.classList.remove('nav-open');menu.setAttribute('aria-expanded','false');scrim.hidden=true;syncNavFocus();}
 menu.addEventListener('click',()=>{const on=!document.body.classList.contains('nav-open');document.body.classList.toggle('nav-open',on);menu.setAttribute('aria-expanded',String(on));scrim.hidden=!on;syncNavFocus();if(on)sidebar.querySelector('a').focus();});
 scrim.addEventListener('click',closeNav);
 $('#theme-toggle').addEventListener('click',()=>{const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=theme;try{localStorage.setItem('microwave-theme',theme);}catch{}updateTheme();});
 function updateTheme(){$('#theme-toggle').textContent=document.documentElement.dataset.theme==='dark'?'浅色':'深色';}
 updateTheme();
 $('#font-toggle').addEventListener('click',()=>{const sizes=['normal','large','larger'],current=document.documentElement.dataset.font||'normal';const font=sizes[(sizes.indexOf(current)+1)%3];document.documentElement.dataset.font=font;try{localStorage.setItem('microwave-font',font);}catch{}$('#font-toggle').textContent={normal:'字号',large:'字号 · 大',larger:'字号 · 更大'}[font];});
 if(kind==='home'){
  const recent=get('microwave-recent');
  if(recent&&/^(?:\d{2}|[ABC]|answers-(?:\d{2}|[ABC])|mock-01-answers)$/.test(recent.page)){
   const a=$('#continue-reading');a.href=recent.page+'.html?resume=1';a.textContent='继续上次阅读 ↗';$('#resume-note').hidden=false;$('#resume-note').textContent=recent.title;
  }
 }
 let scrollTimer;
 function savePosition(){if(!['chapter','answer'].includes(kind))return;const info={page,title:document.title.replace(' · 微波技术',''),scroll:window.scrollY};put('microwave-recent',info);put('microwave-position-'+page,info);}
 window.addEventListener('scroll',()=>{clearTimeout(scrollTimer);scrollTimer=setTimeout(savePosition,180);const max=document.documentElement.scrollHeight-innerHeight;$('.reading-progress').style.width=(max>0?Math.min(100,100*scrollY/max):100)+'%';},{passive:true});
 window.addEventListener('pagehide',savePosition);
 if(new URLSearchParams(location.search).get('resume')==='1'&&!location.hash){const position=get('microwave-position-'+page);if(position)window.addEventListener('load',()=>{document.fonts.ready.then(()=>window.scrollTo(0,position.scroll));});}
 else if(['chapter','answer'].includes(kind)&&!location.hash)savePosition();
 // URL fragment由浏览器处理；保留原题目锚点，分享和后退均无需应用路由。
 const tocLinks=[...document.querySelectorAll('.toc nav a')];
 if('IntersectionObserver'in window){const obs=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){tocLinks.forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id));}},{rootMargin:'-80px 0px -65% 0px'});document.querySelectorAll('.prose h2').forEach(h=>obs.observe(h));}
})();

/* final-review-course-switcher:start */
(function () {
 'use strict';
 if (document.getElementById('course-switcher-open')) return;
 const courses = [
  ['机器学习', 'https://tavis-jiang.github.io/final-review/ml/'],
  ['通信原理', 'https://tavis-jiang.github.io/communication-textbook/'],
  ['微波技术', 'https://tavis-jiang.github.io/microwave-textbook/'],
  ['硬件描述语言与系统仿真', 'https://tavis-jiang.github.io/final-review/hdl/'],
  ['数字信号处理', 'https://tavis-jiang.github.io/dsp-textbook/']
 ];
 const controls = document.querySelector('.reader-controls, .toolbar-actions') || document.querySelector('body > header');
 if (!controls) return;
 const style = document.createElement('style');
 style.textContent = `
 #course-switcher-open{font:inherit;font-size:12px;line-height:1.5;white-space:nowrap;border:1px solid var(--line,#c8d4ce);border-radius:5px;background:transparent;color:inherit;padding:6px 10px;cursor:pointer;flex-shrink:0}
 #course-switcher-dialog{box-sizing:border-box;width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);margin:auto;padding:22px;border:1px solid var(--line,#c8d4ce);border-radius:12px;background:var(--paper,var(--bg,#fff));color:var(--text,var(--ink,#18352d));font:16px/1.5 -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif;overflow:auto}
 #course-switcher-dialog::backdrop{background:#0008}
 #course-switcher-dialog .course-switcher-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}
 #course-switcher-dialog h2{font:600 21px/1.4 inherit;margin:0}
 #course-switcher-dialog button{font:inherit;font-size:13px;color:inherit;border:1px solid var(--line,#c8d4ce);border-radius:5px;background:transparent;padding:6px 10px;cursor:pointer}
 #course-switcher-dialog nav{display:grid;gap:8px}
 #course-switcher-dialog nav a{display:block;padding:12px 14px;border:1px solid var(--line,#c8d4ce);border-radius:7px;font:inherit;color:inherit;text-decoration:none;overflow-wrap:anywhere}
 #course-switcher-dialog nav a:hover,#course-switcher-dialog nav a:focus-visible{background:var(--accent-light,#e7f0ec);outline:2px solid var(--accent,#176248);outline-offset:1px}
 #course-switcher-dialog nav a[aria-current=page]{font-weight:650;border-color:var(--accent,#176248)}
 #course-switcher-dialog .course-switcher-footer{display:flex;flex-wrap:wrap;gap:16px;margin-top:18px;font-size:13px}
 #course-switcher-dialog .course-switcher-footer a{color:inherit;text-decoration:underline}
 @media(max-width:600px){#course-switcher-open{padding:6px 8px}.reader-controls:has(#course-switcher-open){gap:5px}.toolbar-actions:has(#course-switcher-open){gap:5px}body>header:has(#course-switcher-open){flex-wrap:wrap}}
 `;
 document.head.append(style);
 const opener=document.createElement('button');opener.id='course-switcher-open';opener.type='button';opener.textContent='换学科';opener.setAttribute('aria-haspopup','dialog');opener.setAttribute('aria-controls','course-switcher-dialog');
 controls.prepend(opener);
 const dialog=document.createElement('dialog');dialog.id='course-switcher-dialog';dialog.setAttribute('aria-labelledby','course-switcher-title');
 const heading=document.createElement('div');heading.className='course-switcher-heading';
 const title=document.createElement('h2');title.id='course-switcher-title';title.textContent='选择学科';
 const close=document.createElement('button');close.type='button';close.textContent='关闭';close.setAttribute('aria-label','关闭学科切换');heading.append(title,close);dialog.append(heading);
 const nav=document.createElement('nav');nav.setAttribute('aria-label','五科教材');
 for(const [name,url] of courses){const a=document.createElement('a');a.href=url;a.textContent=name;if(location.href.startsWith(url)){a.setAttribute('aria-current','page');a.textContent+=' · 当前学科';}nav.append(a);}
 dialog.append(nav);
 const footer=document.createElement('div');footer.className='course-switcher-footer';
 for(const [name,url] of [['全部教材书架','https://tavis-jiang.github.io/final-review/'],['学习资料','https://tavis-jiang.github.io/learning/'],['个人主页','https://tavis-jiang.github.io/']]){const a=document.createElement('a');a.textContent=name;a.href=url;footer.append(a);}
 dialog.append(footer);document.body.append(dialog);
 opener.addEventListener('click',()=>dialog.showModal());close.addEventListener('click',()=>dialog.close());
 dialog.addEventListener('close',()=>opener.focus());
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const b=dialog.getBoundingClientRect();if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)dialog.close();});
})();
/* final-review-course-switcher:end */
