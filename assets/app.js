var C = window.GEO || {units:[], quiz:[], glossary:[], predicted:[], sheet:[]};
var root = document.getElementById('app');
var barT = document.getElementById('barTitle');
var barB = document.getElementById('barBack');

function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g, function(c){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }

var store = {
  get: function(k, d){
    try { var v = localStorage.getItem('geo101:'+k); return v ? JSON.parse(v) : d; } catch(e){ return d; }
  },
  set: function(k, v){
    try { localStorage.setItem('geo101:'+k, JSON.stringify(v)); } catch(e){}
  }
};

/* ---------- theme ---------- */
(function(){
  var t = store.get('theme', 'dark');
  document.documentElement.setAttribute('data-theme', t);
  document.getElementById('themeBtn').addEventListener('click', function(){
    var cur = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', cur);
    store.set('theme', cur);
    var m = document.querySelector('meta[name="theme-color"]');
    if(m) m.setAttribute('content', cur === 'light' ? '#f4f1ea' : '#0c0e13');
  });
})();

/* ---------- drawer ---------- */
var drawer = document.getElementById('drawer'), scrim = document.getElementById('scrim');
function openDrawer(on){
  drawer.classList.toggle('open', !!on);
  scrim.classList.toggle('open', !!on);
  drawer.setAttribute('aria-hidden', on ? 'false' : 'true');
}
document.getElementById('menuBtn').addEventListener('click', function(){ openDrawer(!drawer.classList.contains('open')); });
scrim.addEventListener('click', function(){ openDrawer(false); });

function buildNav(active){
  var h = '';
  h += '<a class="dr-link'+(active==='home'?' on':'')+'" href="#/"><span class="n">&#9679;</span><span class="t">الرئيسية</span></a>';
  h += '<div class="dr-sec">المحاور</div>';
  C.units.forEach(function(u){
    h += '<a class="dr-link'+(active==='u'+u.id?' on':'')+'" href="#/u/'+u.id+'"><span class="n">'+String(u.id).padStart(2,'0')+'</span><span class="t">'+esc(u.ar)+'</span></a>';
  });
  h += '<div class="dr-sec">المراجعة</div>';
  h += '<a class="dr-link'+(active==='quiz'?' on':'')+'" href="#/quiz"><span class="n">&#10003;</span><span class="t">بنك الأسئلة</span></a>';
  h += '<a class="dr-link'+(active==='exam'?' on':'')+'" href="#/exam"><span class="n">&#9201;</span><span class="t">امتحان تجريبي</span></a>';
  h += '<a class="dr-link'+(active==='glossary'?' on':'')+'" href="#/glossary"><span class="n">A</span><span class="t">معجم المصطلحات</span></a>';
  h += '<a class="dr-link'+(active==='predicted'?' on':'')+'" href="#/predicted"><span class="n">&#9733;</span><span class="t">أسئلة متوقعة</span></a>';
  h += '<a class="dr-link'+(active==='sheet'?' on':'')+'" href="#/sheet"><span class="n">&#9633;</span><span class="t">الورقة الأخيرة</span></a>';
  document.getElementById('drNav').innerHTML = h;
}

/* ---------- search ---------- */
var drQ = document.getElementById('drQ');
function searchIndex(){
  var idx = [];
  C.units.forEach(function(u){
    var text = u.ar + ' ' + u.en;
    (u.blocks||[]).forEach(function(b){
      text += ' ' + [b.ar, b.en, b.term, b.body, (b.items||[]).join(' '), (b.head||[]).join(' '),
        (b.rows||[]).map(function(r){ return r.join(' '); }).join(' ')].join(' ');
    });
    idx.push({ t: u.ar, s: u.en, href: '#/u/'+u.id, text: text });
  });
  C.glossary.forEach(function(g){
    idx.push({ t: g.en, s: g.ar, href: '#/glossary?q='+encodeURIComponent(g.en), text: g.en+' '+g.ar+' '+g.def });
  });
  return idx;
}
var IDX = searchIndex();

if(drQ){
  drQ.addEventListener('input', function(){
    var q = drQ.value.trim().toLowerCase();
    var nav = document.getElementById('drNav');
    if(!q){ buildNav(''); return; }
    var hits = IDX.filter(function(i){ return i.text.toLowerCase().indexOf(q) > -1; }).slice(0, 24);
    if(!hits.length){ nav.innerHTML = '<div class="dr-credit">مفيش نتايج</div>'; return; }
    nav.innerHTML = hits.map(function(i){
      return '<a class="dr-link sr" href="'+i.href+'"><span class="n">&#8250;</span>'+
        '<span class="t"><b>'+esc(i.t)+'</b><br><span class="sub-ar" style="font-size:12px;color:var(--fg-3)">'+esc(i.s)+'</span></span></a>';
    }).join('');
  });
}
document.getElementById('drNav').addEventListener('click', function(e){
  if(e.target.closest('a')){ openDrawer(false); if(drQ) drQ.value=''; }
});

/* ---------- install ---------- */
var deferred = null;
var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;
function syncInstall(){
  document.querySelectorAll('.js-install').forEach(function(el){ el.hidden = !!standalone; });
  document.querySelectorAll('.js-appbox').forEach(function(el){ el.hidden = !!standalone; });
}
window.addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred = e; syncInstall(); });
window.addEventListener('appinstalled', function(){ deferred = null; syncInstall(); });
document.addEventListener('click', function(e){
  var b = e.target.closest('.js-install'); if(!b) return;
  e.preventDefault();
  if(deferred){ deferred.prompt(); deferred.userChoice.then(function(){ deferred = null; syncInstall(); }); return; }
  var ios = /iPad|iPhone|iPod/.test(navigator.userAgent);
  alert(ios
    ? 'اضغط زر المشاركة تحت، وبعدين "إضافة إلى الشاشة الرئيسية".'
    : 'من قائمة المتصفح (النقط التلاتة) اختار "تثبيت التطبيق" أو "إضافة إلى الشاشة الرئيسية".');
});
syncInstall();

/* ---------- blocks ---------- */
function blockHTML(b){
  switch(b.t){
    case 'h2':
      return '<div class="blk"><h2>'+esc(b.ar||'')+(b.en?'<span class="en-s">'+esc(b.en)+'</span>':'')+'</h2></div>';
    case 'def':
      return '<div class="def"><span class="term">'+esc(b.term)+'</span><div class="body">'+b.body+'</div></div>';
    case 'note':
      return '<div class="note">'+b.body+'</div>';
    case 'p':
      return '<p style="margin:0 0 14px;font-size:15.5px;line-height:1.75;color:var(--fg-2)">'+b.body+'</p>';
    case 'list':
      return '<ul class="lst">'+b.items.map(function(i){return '<li>'+i+'</li>';}).join('')+'</ul>';
    case 'numlist':
      return '<ul class="lst num">'+b.items.map(function(i){return '<li>'+i+'</li>';}).join('')+'</ul>';
    case 'table':
      return '<div class="tw"><table><thead><tr>'+b.head.map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+
        b.rows.map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>';}).join('')+'</tr>';}).join('')+
        '</tbody></table></div>';
    case 'split':
      return '<div class="split">'+b.cols.map(function(c){
        return '<div><h4>'+esc(c.h)+'</h4><ul>'+c.items.map(function(i){return '<li>'+i+'</li>';}).join('')+'</ul></div>';
      }).join('')+'</div>';
    case 'img':
      return '<figure class="fig"><div class="fig-in">'+b.svg+'</div>'+(b.cap?'<figcaption>'+b.cap+'</figcaption>':'')+'</figure>';
    default: return '';
  }
}

/* ---------- home ---------- */
function home(){
  var read = store.get('read', {});
  var done = C.units.filter(function(u){ return read[u.id]; }).length;
  var h = '<div class="hero">'+
    '<p class="eyebrow">Geology 101 · Final</p>'+
    '<h1>كل المادة في مكان واحد</h1>'+
    '<div class="meta">'+
      '<span class="pill">'+C.units.length+' محاور</span>'+
      '<span class="pill">'+C.quiz.length+' سؤال</span>'+
      '<span class="pill">'+C.glossary.length+' مصطلح</span>'+
    '</div></div>';

  h += '<a class="card feat wide" href="#/quiz" style="margin-bottom:12px">'+
    '<span class="n">QUESTION BANK</span><h3>بنك الأسئلة</h3>'+
    '<p class="sub">'+C.quiz.length+' questions · answers and why</p></a>';
  h += '<a class="card feat wide" href="#/exam" style="margin-bottom:12px">'+
    '<span class="n">MOCK EXAM</span><h3>امتحان تجريبي</h3>'+
    '<p class="sub">20 questions · 45 minutes · score at the end</p></a>';
  h += '<a class="card feat wide" href="#/predicted" style="margin-bottom:12px">'+
    '<span class="n">MOST LIKELY</span><h3>أسئلة متوقعة للفاينل</h3>'+
    '<p class="sub">what the final will probably ask · with the answer</p></a>';
  h += '<a class="card feat wide" href="#/glossary" style="margin-bottom:12px">'+
    '<span class="n">GLOSSARY</span><h3>معجم المصطلحات</h3>'+
    '<p class="sub">'+C.glossary.length+' terms · English and Arabic</p></a>';
  h += '<a class="card feat wide" href="#/sheet" style="margin-bottom:12px">'+
    '<span class="n">LAST SHEET</span><h3>الورقة الأخيرة</h3>'+
    '<p class="sub">everything to memorise · one page</p></a>';

  if(!standalone) h += '<div class="appbox js-appbox">'+
    '<div class="apptxt">'+
      '<p class="eyebrow">APP</p>'+
      '<h3>نزّله على شاشتك</h3>'+
      '<p class="sub">يفتح زي أي تطبيق من غير شريط المتصفح، ويفتح من غير نت بعد أول مرة.</p>'+
      '<button class="btn js-install">حمّل التطبيق</button>'+
    '</div>'+
  '</div>';

  h += '<div class="prog"><div class="prog-bar"><i style="width:'+(done/C.units.length*100)+'%"></i></div>'+
       '<span class="prog-n" dir="ltr">'+done+' / '+C.units.length+'</span></div>';

  h += '<p class="eyebrow" style="margin:26px 0 12px">Units</p><div class="chstrip">';
  C.units.forEach(function(u){
    h += '<a class="chpill'+(read[u.id]?' done':'')+'" href="#/u/'+u.id+'" aria-label="'+esc(u.ar)+'">'+
      String(u.id).padStart(2,'0')+'</a>';
  });
  h += '</div>';
  h += '<div class="credit"><span class="by">Made By Eto.Edu - Mohammed Saad</span><span class="cr">© 2026 جميع الحقوق محفوظة</span></div>';
  root.innerHTML = h;
  barT.innerHTML = '<b>Geology 101</b>';
  barB.classList.add('hide');
  buildNav('home');
}

/* ---------- unit page ---------- */
function unit(id){
  var i = C.units.findIndex(function(u){ return String(u.id)===String(id); });
  if(i < 0){ root.innerHTML = '<div class="center">المحور مش موجود</div>'; return; }
  var u = C.units[i], read = store.get('read', {});
  var h = '<div class="chead"><span class="kicker">Unit '+String(u.id).padStart(2,'0')+'</span>'+
    '<h1>'+esc(u.ar)+'</h1><p class="en-t">'+esc(u.en)+'</p></div>';
  h += (u.blocks||[]).map(blockHTML).join('');
  h += '<button class="readbtn" id="readBtn" data-on="'+(read[u.id]?1:0)+'">'+(read[u.id]?'&#10003; خلصت المحور':'علّمه كمقروء')+'</button>';
  var qn = C.quiz.filter(function(q){ return String(q.unit)===String(u.id); }).length;
  if(qn) h += '<a class="qlink" href="#/quiz">حل أسئلة المحور ده <span dir="ltr">('+qn+')</span></a>';
  h += '<div class="pnav">';
  if(i > 0) h += '<a href="#/u/'+C.units[i-1].id+'"><span class="lbl">السابق</span><span class="tt">'+esc(C.units[i-1].ar)+'</span></a>';
  if(i < C.units.length-1) h += '<a class="next" href="#/u/'+C.units[i+1].id+'"><span class="lbl">التالي</span><span class="tt">'+esc(C.units[i+1].ar)+'</span></a>';
  else h += '<a class="next" href="#/quiz"><span class="lbl">التالي</span><span class="tt">بنك الأسئلة</span></a>';
  h += '</div>';
  root.innerHTML = h;
  barT.innerHTML = '<b>'+esc(u.ar)+'</b>';
  barB.classList.remove('hide');
  buildNav('u'+u.id);
  var rb = document.getElementById('readBtn');
  rb.addEventListener('click', function(){
    var r = store.get('read', {});
    if(r[u.id]) delete r[u.id]; else r[u.id] = 1;
    store.set('read', r);
    rb.setAttribute('data-on', r[u.id] ? '1' : '0');
    rb.innerHTML = r[u.id] ? '&#10003; خلصت المحور' : 'علّمه كمقروء';
  });
  window.scrollTo(0, 0);
}

/* ---------- glossary ---------- */
function glossary(){
  var h = '<div class="chead"><span class="kicker">Glossary</span><h1>معجم المصطلحات</h1>'+
    '<p class="en-t">'+C.glossary.length+' terms · English term, Arabic meaning, the sentence the exam wants</p></div>';
  h += '<div class="dr-search" style="margin-bottom:16px"><input id="gQ" type="search" placeholder="دوّر على مصطلح..." autocomplete="off"></div>';
  h += '<div id="glist"></div>';
  root.innerHTML = h;
  barT.innerHTML = '<b>معجم المصطلحات</b>';
  barB.classList.remove('hide');
  buildNav('glossary');

  var input = document.getElementById('gQ');
  var initial = (location.hash.split('?q=')[1] || '').replace(/\+/g,' ');
  if(initial) input.value = decodeURIComponent(initial);

  function paint(){
    var q = input.value.trim().toLowerCase();
    var list = C.glossary.filter(function(g){
      return !q || (g.en+' '+g.ar+' '+g.def).toLowerCase().indexOf(q) > -1;
    });
    var el = document.getElementById('glist');
    if(!list.length){ el.innerHTML = '<div class="center">مفيش مصطلح بالاسم ده.</div>'; return; }
    el.innerHTML = list.map(function(g){
      return '<div class="gitem">'+
        '<div class="gterm"><span class="en" dir="ltr">'+esc(g.en)+'</span><span class="gar">'+esc(g.ar)+'</span></div>'+
        '<p class="gdef">'+esc(g.def)+'</p>'+
        (g.unit?'<span class="gtag">Unit '+g.unit+'</span>':'')+
      '</div>';
    }).join('');
  }
  paint();
  input.addEventListener('input', paint);
  window.scrollTo(0, 0);
}

/* ---------- predicted ---------- */
function predicted(){
  var h = '<div class="chead"><span class="kicker">Most likely</span><h1>أسئلة متوقعة للفاينل</h1>'+
    '<p class="en-t">what the final will probably ask · with the answer and why it is likely</p></div>';
  h += '<div class="note" style="margin-bottom:20px">مبنية على أسئلة الميد الرسمية، وعلى الحاجات اللي الدكتور شدّد عليها في المحاضرات، وعلى الأجزاء اللي ما جاتش في الميد.</div>';
  var groups = {};
  C.predicted.forEach(function(p){ (groups[p.unit] = groups[p.unit] || []).push(p); });
  Object.keys(groups).sort(function(a,b){ return a-b; }).forEach(function(k){
    var u = C.units.filter(function(x){ return String(x.id)===String(k); })[0];
    h += '<p class="eyebrow" style="margin:24px 0 12px">'+(u ? 'U'+k+' · '+esc(u.ar) : 'Unit '+k)+'</p>';
    groups[k].forEach(function(p, idx){
      h += '<div class="q" data-a="'+p.a+'">'+
        '<span class="qn">P'+(idx+1)+(p.tag?' &middot; '+esc(p.tag):'')+'</span>'+
        '<p class="qt" dir="ltr">'+esc(p.q)+'</p>'+
        p.opts.map(function(o,i){
          return '<button class="opt" data-i="'+i+'"><span class="k">'+'ABCD'[i]+'</span><span dir="ltr">'+esc(stripLetter(o))+'</span></button>';
        }).join('')+
        '<div class="qexp">'+p.exp+(p.why?'<br><br><b>ليه متوقع:</b> '+p.why:'')+'</div>'+
      '</div>';
    });
  });
  root.innerHTML = h;
  barT.innerHTML = '<b>أسئلة متوقعة</b>';
  barB.classList.remove('hide');
  buildNav('predicted');
  document.querySelectorAll('#app .q').forEach(function(q){
    q.addEventListener('click', function(e){
      var o = e.target.closest('.opt'); if(!o) return;
      if(q.classList.contains('answered')) return;
      var a = +q.getAttribute('data-a'), i = +o.getAttribute('data-i');
      q.classList.add('answered');
      q.querySelectorAll('.opt')[a].classList.add('correct');
      if(i !== a) o.classList.add('wrong');
      var exp = q.querySelector('.qexp');
      if(exp) exp.classList.add('show');
    });
  });
  window.scrollTo(0, 0);
}

/* ---------- last sheet ---------- */
function sheet(){
  var h = '<div class="chead"><span class="kicker">Last sheet</span><h1>الورقة الأخيرة</h1>'+
    '<p class="en-t">everything to have in your head before you walk in</p></div>';
  C.sheet.forEach(function(sec){
    h += '<div class="sheet-sec'+(sec.inline?' inline':'')+'">'+
      '<h2>'+esc(sec.ar)+'<span>'+esc(sec.en||'')+'</span></h2>'+
      '<ul>'+sec.items.map(function(i){ return '<li>'+i+'</li>'; }).join('')+'</ul></div>';
  });
  root.innerHTML = h;
  barT.innerHTML = '<b>الورقة الأخيرة</b>';
  barB.classList.remove('hide');
  buildNav('sheet');
  window.scrollTo(0, 0);
}

/* ---------- routing ---------- */
function route(){
  var hash = location.hash || '#/';
  if(hash !== '#/exam') stopExamTimer();
  if(hash.indexOf('#/u/') === 0) return unit(hash.slice(4).split('?')[0]);
  if(hash === '#/quiz') return quiz();
  if(hash === '#/exam') return exam();
  if(hash.indexOf('#/glossary') === 0) return glossary();
  if(hash === '#/predicted') return predicted();
  if(hash === '#/sheet') return sheet();
  return home();
}
window.addEventListener('hashchange', route);
barB.addEventListener('click', function(){ if(history.length > 1) history.back(); else location.hash = '#/'; });

/* scroll to top on nav, except when going back */
document.addEventListener('click', function(e){
  var a = e.target.closest('a'); if(!a) return;
  var href = a.getAttribute('href') || '';
  if(href.indexOf('#/') === 0) window.scrollTo(0, 0);
});

route();
