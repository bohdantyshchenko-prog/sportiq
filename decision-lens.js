(() => {
  'use strict';
  const N = window.NOVIQ;
  if (!N || !Array.isArray(N.matches)) return;
  const copy = {
    ru:{title:'Decision Lens',sub:'Сначала матчи, где есть что понять',demo:'ЛОКАЛЬНЫЕ ДЕМО-СИГНАЛЫ',search:'Поиск команды или турнира',sortIQ:'По Sports IQ',sortTime:'По времени',sortRisk:'По неопределённости',live:'LIVE',upcoming:'Скоро',replay:'Replay',all:'Все',empty:'По этому запросу матчей нет.',lens:'Фокус',high:'Высокая неопределённость',medium:'Средняя неопределённость',low:'Низкая неопределённость'},
    uk:{title:'Decision Lens',sub:'Спочатку матчі, в яких є що зрозуміти',demo:'ЛОКАЛЬНІ ДЕМО-СИГНАЛИ',search:'Пошук команди або турніру',sortIQ:'За Sports IQ',sortTime:'За часом',sortRisk:'За невизначеністю',live:'LIVE',upcoming:'Скоро',replay:'Replay',all:'Усі',empty:'За цим запитом матчів немає.',lens:'Фокус',high:'Висока невизначеність',medium:'Середня невизначеність',low:'Низька невизначеність'},
    en:{title:'Decision Lens',sub:'Start with matches worth understanding',demo:'LOCAL DEMO SIGNALS',search:'Search team or competition',sortIQ:'Sports IQ',sortTime:'Kickoff',sortRisk:'Uncertainty',live:'LIVE',upcoming:'Upcoming',replay:'Replay',all:'All',empty:'No matches found.',lens:'Focus',high:'High uncertainty',medium:'Medium uncertainty',low:'Low uncertainty'}
  };
  const matchesScreen=document.querySelector('[data-screen="matches"]');
  const list=document.querySelector('#matchList');
  if(!matchesScreen||!list)return;
  let query='',sort='iq',status='all';
  const t=()=>copy[N.state?.language]||copy.ru;
  const escape=N.util?.escape||((s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])));
  function mount(){
    let panel=matchesScreen.querySelector('.decision-lens');
    if(panel)return panel;
    panel=document.createElement('section');panel.className='decision-lens';
    panel.innerHTML='<div class="dl-head"><div><p class="kicker">VELQOR · INTELLIGENCE</p><h3></h3><p class="dl-sub"></p></div><span class="dl-mark">V</span></div><span class="dl-demo"></span><label class="dl-search"><span aria-hidden="true">⌕</span><input type="search" maxlength="80" /></label><div class="dl-controls"><div class="dl-status" role="group"></div><div class="dl-sort" role="group"></div></div>';
    const filters=panel.querySelector('.dl-status'), sorts=panel.querySelector('.dl-sort');
    panel.querySelector('h3').textContent=t().title;panel.querySelector('.dl-sub').textContent=t().sub;panel.querySelector('.dl-demo').textContent=t().demo;
    panel.querySelector('input').placeholder=t().search;
    filters.innerHTML=[['all',t().all],['LIVE',t().live],['UPCOMING',t().upcoming],['REPLAY',t().replay]].map(([v,label])=>'<button type="button" data-dl-status="'+v+'" class="'+(status===v?'active':'')+'">'+escape(label)+'</button>').join('');
    sorts.innerHTML=[['iq',t().sortIQ],['time',t().sortTime],['risk',t().sortRisk]].map(([v,label])=>'<button type="button" data-dl-sort="'+v+'" class="'+(sort===v?'active':'')+'">'+escape(label)+'</button>').join('');
    list.insertAdjacentElement('beforebegin',panel);
    return panel;
  }
  function apply(){
    const panel=mount(),input=panel.querySelector('input');
    if(input.value!==query)input.value=query;
    panel.querySelectorAll('[data-dl-status]').forEach(b=>b.classList.toggle('active',b.dataset.dlStatus===status));
    panel.querySelectorAll('[data-dl-sort]').forEach(b=>b.classList.toggle('active',b.dataset.dlSort===sort));
    const cards=[...list.querySelectorAll('.mini-match')];
    cards.forEach(card=>{card.dataset.matchId=card.dataset.id||''});
    const filtered=cards.filter(card=>{
      const m=N.matches.find(x=>x.id===card.dataset.id);if(!m)return true;
      const text=[m.home,m.away,m.tournament].join(' ').toLowerCase();
      return (!query||text.includes(query.toLowerCase()))&&(status==='all'||m.status===status);
    });
    const score=m=>Number(m.intelligence||0);
    filtered.sort((a,b)=>{
      const A=N.matches.find(x=>x.id===a.dataset.id),B=N.matches.find(x=>x.id===b.dataset.id);
      if(!A||!B)return 0;
      if(sort==='risk')return (A.status==='UPCOMING'?1:0)-(B.status==='UPCOMING'?1:0)||A.signals.filter(s=>/OPEN|MED|HIGH/i.test(s[0])).length-B.signals.filter(s=>/OPEN|MED|HIGH/i.test(s[0])).length;
      if(sort==='time')return String(A.time||'').localeCompare(String(B.time||''));
      return score(B)-score(A);
    });
    cards.forEach(c=>c.hidden=true);
    const currentOrder=[...list.querySelectorAll('.mini-match')].filter(c=>!c.hidden).map(c=>c.dataset.id);\n    const targetOrder=filtered.map(c=>c.dataset.id);\n    if(currentOrder.join('|')!==targetOrder.join('|'))filtered.forEach(c=>{c.hidden=false;list.append(c)});\n    else filtered.forEach(c=>{c.hidden=false});
    let empty=list.querySelector('.dl-empty');if(filtered.length===0){if(!empty){empty=document.createElement('div');empty.className='dl-empty';empty.textContent=t().empty;list.append(empty)}}else empty?.remove();
  }
  const panel=mount();
  panel.addEventListener('input',e=>{if(e.target.matches('input[type="search"]')){query=e.target.value;apply()}});
  panel.addEventListener('click',e=>{const s=e.target.closest('[data-dl-status]'),o=e.target.closest('[data-dl-sort]');if(s){status=s.dataset.dlStatus;apply()}if(o){sort=o.dataset.dlSort;apply()}});
  const observer=new MutationObserver(()=>{if(!matchesScreen.querySelector('.decision-lens'))mount();apply()});
  observer.observe(list,{childList:true});
  apply();
  document.addEventListener('click',e=>{if(e.target.closest('[data-nav="matches"]'))setTimeout(apply,0)});
})();