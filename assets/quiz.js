/* question bank + mock exam — depends on helpers in app.js (esc, store, root, barT, barB, buildNav, C) */
var qSearch = '', qUnit = 'all', qSrc = 'all', ex = null, exTimer = null;

function stripLetter(o){ return String(o).replace(/^\s*[A-Da-d][\)\.\-]\s*/, ''); }

function isMidterm(q){ return q.src === 'midterm'; }

function quiz(){
  var h = '<div class="chead"><span class="kicker">Question bank</span><h1>بنك الأسئلة</h1>'+
    '<p class="en-t">' + C.quiz.length + ' questions · MCQ · answers and why</p></div>';
  if(qSearch){
    h += '<div class="sbar">بتحسب على: <b dir="ltr">'+esc(qSearch)+'</b>'+
         '<button class="chip" id="qClear" style="margin-right:10px">امسح</button></div>';
  }
  h += '<div class="chips" id="grp">'+
       '<button class="chip'+(qSrc==='all'?' on':'')+'" data-f="all">الكل</button>'+
       '<button class="chip'+(qSrc==='midterm'?' on':'')+'" data-f="midterm">أسئلة الميد</button>'+
       '<button class="chip'+(qSrc==='bank'?' on':'')+'" data-f="bank">أسئلة متوقعة</button></div>';
  h += '<div class="chips" id="uchips"><button class="chip'+(qUnit==='all'?' on':'')+'" data-f="all">كل المحاور</button>';
  C.units.forEach(function(u){ h += '<button class="chip num'+(String(qUnit)===String(u.id)?' on':'')+'" data-f="'+u.id+'">'+u.id+'</button>'; });
  h += '</div><div id="qlist"></div>';
  root.innerHTML = h;
  barT.innerHTML = '<b>بنك الأسئلة</b>';
  barB.classList.remove('hide');
  buildNav('quiz');

  function paint(){
    var list = C.quiz.filter(function(q){
      if(qSearch && (q.q + ' ' + q.opts.join(' ')).toLowerCase().indexOf(qSearch) < 0) return false;
      if(qUnit !== 'all' && String(q.unit) !== String(qUnit)) return false;
      if(qSrc === 'midterm' && !isMidterm(q)) return false;
      if(qSrc === 'bank' && isMidterm(q)) return false;
      return true;
    });
    var el = document.getElementById('qlist');
    if(!list.length){ el.innerHTML = '<div class="center">مفيش أسئلة هنا لسه.</div>'; return; }
    el.innerHTML = '<div class="qcount" style="margin-bottom:12px">' + list.length + ' سؤال</div>' +
      list.map(function(q, idx){
        var unit = C.units.filter(function(u){ return String(u.id)===String(q.unit); })[0];
        var tag = (unit ? 'U'+q.unit : '') + (isMidterm(q) ? ' · midterm' : '');
        return '<div class="q" data-a="'+q.a+'">'+
          '<span class="qn">Q'+(idx+1)+(tag?' &middot; '+esc(tag):'')+'</span>'+
          '<p class="qt" dir="ltr">'+esc(q.q)+'</p>'+
          q.opts.map(function(o,i){
            return '<button class="opt" data-i="'+i+'"><span class="k">'+'ABCD'[i]+'</span><span dir="ltr">'+esc(stripLetter(o))+'</span></button>';
          }).join('')+
          (q.exp?'<div class="qexp">'+q.exp+'</div>':'')+
        '</div>';
      }).join('');
  }
  paint();

  var qc = document.getElementById('qClear');
  if(qc) qc.addEventListener('click', function(){ qSearch=''; quiz(); });

  function wire(id, setter){
    document.getElementById(id).addEventListener('click', function(e){
      var b = e.target.closest('.chip'); if(!b) return;
      setter(b.getAttribute('data-f'));
      [].forEach.call(this.querySelectorAll('.chip'), function(c){ c.classList.toggle('on', c===b); });
      paint();
    });
  }
  wire('grp', function(v){ qSrc = v; });
  wire('uchips', function(v){ qUnit = v; });

  document.getElementById('qlist').addEventListener('click', function(e){
    var o = e.target.closest('.opt'); if(!o) return;
    var q = o.closest('.q'); if(q.classList.contains('answered')) return;
    var a = +q.getAttribute('data-a'), i = +o.getAttribute('data-i');
    q.classList.add('answered');
    var opts = q.querySelectorAll('.opt');
    opts[a].classList.add('correct');
    if(i !== a) o.classList.add('wrong');
    var exp = q.querySelector('.qexp');
    if(exp) exp.classList.add('show');
  });
}

/* ---------- mock exam ---------- */
function stopExamTimer(){ if(exTimer){ clearInterval(exTimer); exTimer = null; } }
function fmtT(s){ var m = Math.floor(s/60), r = s%60; return (m<10?'0':'')+m+':'+(r<10?'0':'')+r; }

function exam(){
  if(ex && !ex.done) return examRun();
  return examSetup();
}

function examSetup(){
  stopExamTimer(); ex = null;
  var mins = (C.exam && C.exam.minutes) || 45;
  var h = '<div class="chead"><span class="kicker">Mock exam</span><h1>امتحان تجريبي</h1>'+
    '<p class="en-t">'+mins+' minutes · '+((C.exam&&C.exam.count)||20)+' questions · 0.5 each</p></div>';
  h += '<div class="note" style="margin-bottom:18px">نفس فورمات الميد: <b dir="ltr">20 MCQ</b> في <b dir="ltr">45</b> دقيقة، كل سؤال <b dir="ltr">0.5</b> درجة. الإجابة بتظهر في الآخر بس.</div>';
  h += '<p class="eyebrow" style="margin:0 0 10px">عدد الأسئلة</p>';
  h += '<div class="chips" id="exN">'+
    '<button class="chip" data-v="10">10</button>'+
    '<button class="chip on" data-v="20">20</button>'+
    '<button class="chip" data-v="40">40</button>'+
    '<button class="chip" data-v="all">كل الأسئلة</button></div>';
  h += '<p class="eyebrow" style="margin:20px 0 10px">المحاور</p>';
  h += '<div class="chips" id="exU"><button class="chip on" data-v="all">كل المحاور</button>'+
    C.units.map(function(u){ return '<button class="chip num" data-v="'+u.id+'">'+u.id+'</button>'; }).join('')+'</div>';
  h += '<button class="btn" id="exStart" style="margin-top:22px">ابدأ الامتحان</button>';
  var sw = (store.get('wrong', []) || []).filter(function(i){ return i>=0 && i<C.quiz.length; });
  if(sw.length) h += '<button class="btn ghost" id="exWrong" style="margin-top:10px">راجع اللي غلطت فيه <span dir="ltr">('+sw.length+')</span></button>';
  root.innerHTML = h;
  barT.innerHTML = '<b>امتحان تجريبي</b>'; barB.classList.remove('hide'); buildNav('exam');

  var n = '20', u = 'all';
  document.getElementById('exN').addEventListener('click', function(e){
    var b = e.target.closest('.chip'); if(!b) return; n = b.getAttribute('data-v');
    [].forEach.call(this.querySelectorAll('.chip'), function(c){ c.classList.toggle('on', c===b); });
  });
  document.getElementById('exU').addEventListener('click', function(e){
    var b = e.target.closest('.chip'); if(!b) return; u = b.getAttribute('data-v');
    [].forEach.call(this.querySelectorAll('.chip'), function(c){ c.classList.toggle('on', c===b); });
  });
  var ew = document.getElementById('exWrong');
  if(ew) ew.addEventListener('click', function(){
    var list = (store.get('wrong', []) || []).filter(function(i){ return i>=0 && i<C.quiz.length; });
    if(!list.length) return;
    ex = { list: list.map(function(i){ return C.quiz[i]; }), i:0, ans:[], t0:Date.now(), done:false };
    examRun();
  });
  document.getElementById('exStart').addEventListener('click', function(){
    var pool = C.quiz.filter(function(q){ return u==='all' || String(q.unit)===String(u); }).slice();
    for(var i=pool.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=pool[i]; pool[i]=pool[j]; pool[j]=t; }
    var count = n==='all' ? pool.length : Math.min(+n, pool.length);
    ex = { list: pool.slice(0,count), i:0, ans:[], t0:Date.now(), done:false };
    examRun();
  });
}

function examRun(){
  stopExamTimer();
  var q = ex.list[ex.i], total = ex.list.length;
  var h = '<div class="exbar">'+
    '<span class="exn" dir="ltr">'+(ex.i+1)+' / '+total+'</span>'+
    '<span class="exline"><i style="width:'+Math.round(ex.i/total*100)+'%"></i></span>'+
    '<span class="extime" id="exTime" dir="ltr">00:00</span></div>';
  h += '<div class="q" id="exq">'+
    '<span class="qn">Q'+(ex.i+1)+'</span>'+
    '<p class="qt" dir="ltr">'+esc(q.q)+'</p>'+
    q.opts.map(function(o,i){ return '<button class="opt" data-i="'+i+'"><span class="k">'+'ABCD'[i]+'</span><span dir="ltr">'+esc(stripLetter(o))+'</span></button>'; }).join('')+
    '</div>';
  h += '<div class="exfoot"><button class="btn" id="exNext" disabled>'+
       (ex.i===total-1?'خلاص، شوف النتيجة':'التالي')+'</button>'+
       '<button class="btn ghost" id="exQuit">وقف</button></div>';
  root.innerHTML = h;
  barT.innerHTML = '<b>سؤال '+(ex.i+1)+' من '+total+'</b>';
  barB.classList.remove('hide'); buildNav('exam');

  var picked = ex.ans[ex.i];
  if(picked!==undefined && picked!==null){
    [].forEach.call(document.querySelectorAll('#exq .opt'), function(o){
      if(+o.getAttribute('data-i')===picked) o.classList.add('pick');
    });
    document.getElementById('exNext').disabled = false;
  }
  document.getElementById('exq').addEventListener('click', function(e){
    var o = e.target.closest('.opt'); if(!o) return;
    var i = +o.getAttribute('data-i');
    ex.ans[ex.i] = i;
    [].forEach.call(this.querySelectorAll('.opt'), function(x){ x.classList.toggle('pick', x===o); });
    document.getElementById('exNext').disabled = false;
  });
  document.getElementById('exNext').addEventListener('click', function(){
    if(ex.i < total-1){ ex.i++; examRun(); } else { examDone(); }
  });
  document.getElementById('exQuit').addEventListener('click', function(){
    if(confirm('تحب تسيب الامتحان وتشوف النتيجة؟')){ examDone(); }
  });

  function tick(){ var el=document.getElementById('exTime'); if(el) el.textContent = fmtT(Math.floor((Date.now()-ex.t0)/1000)); }
  tick(); exTimer = setInterval(tick, 1000);
}

function examDone(){
  stopExamTimer();
  var total = ex.list.length, right = 0, wrong = [];
  ex.list.forEach(function(q,i){
    if(ex.ans[i]===q.a) right++; else wrong.push({ q:q, i:i, pick:ex.ans[i] });
  });
  var secs = Math.floor((Date.now()-ex.t0)/1000), pct = Math.round(right/total*100);
  var mark = (right * 0.5).toFixed(1);
  ex.done = true;
  try { store.set('wrong', wrong.map(function(w){ return C.quiz.indexOf(w.q); }).filter(function(i){ return i>=0; })); } catch(e){}

  var h = '<div class="chead"><span class="kicker">Result</span><h1 dir="ltr">'+right+' / '+total+'</h1>'+
    '<p class="en-t">'+mark+' من '+(total*0.5).toFixed(1)+' · '+pct+'% &middot; '+fmtT(secs)+'</p></div>';
  h += '<div class="scorebar"><i style="width:'+pct+'%"></i></div>';
  if(wrong.length){
    h += '<p class="eyebrow" style="margin:26px 0 12px">اللي غلطت فيه</p>';
    h += wrong.map(function(w){
      var q = w.q;
      return '<div class="q answered">'+
        '<span class="qn">Q'+(w.i+1)+'</span>'+
        '<p class="qt" dir="ltr">'+esc(q.q)+'</p>'+
        q.opts.map(function(o,i){
          var cls = i===q.a ? ' correct' : (i===w.pick ? ' wrong' : '');
          return '<div class="opt'+cls+'"><span class="k">'+'ABCD'[i]+'</span><span dir="ltr">'+esc(stripLetter(o))+'</span></div>';
        }).join('')+
        (q.exp?'<div class="qexp show">'+q.exp+'</div>':'')+
      '</div>';
    }).join('');
  } else {
    h += '<div class="note" style="margin-top:20px">كله صح. جاهز للفاينل.</div>';
  }
  h += '<button class="btn" id="exAgain" style="margin-top:20px">امتحان تاني</button>';
  root.innerHTML = h;
  barT.innerHTML = '<b>النتيجة</b>';
  document.getElementById('exAgain').addEventListener('click', function(){ ex = null; examSetup(); });
}
