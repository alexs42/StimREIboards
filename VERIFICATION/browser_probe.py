# Headless-browser regression probe for a built Stim Room file (needs Python Playwright with Chromium).
# Usage: python3 VERIFICATION/browser_probe.py /absolute/path/to/StimREIboards_vX_YZ.html [results.json]
# Checks: 20 routes, every topic and tutorial step, rating under filters, quiz options, citation resolution,
# keyboard access, dialogs, speed drill, title page. It prints a JSON report; "errors" must be empty.
import sys, json, time
from playwright.sync_api import sync_playwright

path = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else None
url = 'file://' + path
R = {'file': path, 'errors': [], 'routes': {}, 'checks': {}}

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1440, 'height': 900})
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: R['errors'].append('pageerror: ' + str(e)[:300]))
    pg.on('console', lambda m: R['errors'].append('console: ' + m.text[:300]) if m.type == 'error' and 'net::ERR' not in m.text and 'favicon' not in m.text else None)
    pg.goto(url); pg.wait_for_timeout(600)
    R['checks']['version'] = pg.evaluate("APP_VERSION")
    R['checks']['counts'] = pg.evaluate("({cards:CARDS.length,topics:TOPICS.length,tut:TUTORIALS.length,kn:KEY_NUMBERS.length,defs:DEFINITIONS.length,cit:CITATIONS.length,sem:SEMINAL_CITATIONS.length})")
    R['checks']['splash_visible'] = pg.evaluate("(()=>{const s=document.getElementById('splash-overlay');return !!s&&getComputedStyle(s).display!=='none'})()")
    # dismiss splash
    pg.evaluate("dismissSplash()"); pg.wait_for_timeout(300)

    def go(h):
        pg.evaluate("h=>{location.hash=h}", h); pg.wait_for_timeout(250)
        return pg.evaluate("(()=>{const v=document.getElementById('view-container');return {len:(v&&v.innerText||'').length, lit:((v&&v.innerText||'').match(/\\*\\*/g)||[]).length, hashes:((v&&v.innerText||'').match(/^#{1,6} /gm)||[]).length}})()")

    routes = ['#/', '#/stats', '#/guide', '#/flashcards', '#/flashcards/3', '#/quiz', '#/drill', '#/topics', '#/topic/TS-D01-01',
              '#/topic/TS-D06-01', '#/topic/TS-D03-05', '#/topic/TS-D02-03', '#/topic/TS-D12-01', '#/tutor', '#/tutor/TT-D01-01',
              '#/reference', '#/glossary', '#/citations', '#/seminal', '#/progress']
    for h in routes:
        n = len(R['errors']); r = go(h); r['new_errors'] = len(R['errors']) - n; R['routes'][h] = r

    # ---- all topics: literal markdown, empty truth labels, VERIFY tags
    R['checks']['topics'] = pg.evaluate("""(()=>{let lit=0,litTopics=0,hash=0,emptyTruth=0,verify=0,trapNoTruth=0;const vc=document.getElementById('view-container');
      TOPICS.forEach(t=>{location.hash='#/topic/'+t.id;route();const tx=vc.innerText;const m=(tx.match(/\\*\\*/g)||[]).length;if(m){lit+=m;litTopics++;}
        hash+=(tx.match(/^#{1,6} /gm)||[]).length;verify+=(tx.match(/\\[VERIFY/g)||[]).length;
        vc.querySelectorAll('.trap-truth').forEach(e=>{if(!e.textContent.trim())emptyTruth++;});
        vc.querySelectorAll('.trap-item').forEach(e=>{if(!e.querySelector('.trap-truth'))trapNoTruth++;});});
      return {literalBoldMarkers:lit,topicsWithLiteralBold:litTopics,literalHashHeadings:hash,emptyTruthLabels:emptyTruth,trapItemsWithoutTruth:trapNoTruth,verifyTags:verify};})()""")

    # ---- all tutorials, every step: heading shown? scenario prompt shown?
    R['checks']['tutorials'] = pg.evaluate("""(()=>{const vc=document.getElementById('view-container');let steps=0,withHeading=0,headingShown=0,scen=0,scenPromptShown=0,chk=0,chkPromptShown=0,miss=[];
      const norm=s=>String(s||'').replace(/\\s+/g,' ').trim();
      TUTORIALS.forEach(t=>{(t.steps||[]).forEach((st,i)=>{steps++;S.tutorialStep=i;location.hash='#/tutor/'+t.id;S.param=t.id;S.tutorialStep=i;route();S.tutorialStep=i;renderTutorial(vc,t.id);
        const tx=norm(vc.innerText);const hd=norm(st.heading||st.title);
        if(hd){withHeading++;if(tx.toLowerCase().includes(hd.toLowerCase()))headingShown++;else if(miss.length<5)miss.push(t.id+'#'+i+' heading');}
        const pr=norm(st.prompt||st.question).slice(0,60);
        if(st.type==='scenario'&&pr){scen++;if(tx.includes(pr))scenPromptShown++;else if(miss.length<5)miss.push(t.id+'#'+i+' scenario prompt');}
        if(st.type==='checkpoint'&&pr){chk++;if(tx.includes(pr))chkPromptShown++;}});});
      return {steps,withHeading,headingShown,scenarioWithPrompt:scen,scenarioPromptShown:scenPromptShown,checkpointWithPrompt:chk,checkpointPromptShown:chkPromptShown,miss};})()""")
    R['checks']['tutorial_errors'] = len(R['errors'])

    # ---- flashcard rating under the New filter must show the next card, not skip one
    pg.evaluate("(()=>{try{localStorage.clear()}catch(e){}})()"); pg.reload(); pg.wait_for_timeout(500); pg.evaluate("dismissSplash()")
    R['checks']['rating'] = pg.evaluate("""(()=>{location.hash='#/flashcards/1';route();const res={};
      for(const f of ['all','new','due']){S.cardFilter.mode=f;S.cardIndex=0;S.flipped=false;route();
        const before=getFilteredCards(S.domain).map(c=>c.id);const first=before[0],expectedNext=before[1];
        if(!first){res[f]={empty:true};continue;}
        rateCard(4);const after=getFilteredCards(S.domain);const shown=after[S.cardIndex]&&after[S.cardIndex].id;
        res[f]={first,expectedNext,shown,ok:shown===expectedNext,poolBefore:before.length,poolAfter:after.length};}
      return res;})()""")
    R['checks']['weak_filter_records'] = pg.evaluate("""(()=>{try{localStorage.clear()}catch(e){};S.cardFilter.mode='weak';location.hash='#/flashcards/2';route();
      const raw=localStorage.getItem('stimroom_sm2')||localStorage.getItem('stimroom_progress')||'';let keys=[];for(let i=0;i<localStorage.length;i++)keys.push(localStorage.key(i)+':'+(localStorage.getItem(localStorage.key(i))||'').length);S.cardFilter.mode='all';return keys;})()""")

    # ---- quiz: options for every card
    R['checks']['quiz'] = pg.evaluate("""(()=>{let n=0,dup=0,yn=0,lt4=0,keyLongest=0,keyShortest=0,keyEndsPeriodOnly=0,lenRatio=[];const bad=[];
      CARDS.forEach(c=>{const g=genChoices(c);n++;const tx=g.choices.map(x=>typeof x==='string'?x:x.text);
        if(tx.length<4)lt4++;if(new Set(tx.map(t=>t.toLowerCase().trim())).size<tx.length)dup++;
        const key=tx[g.ci];if(/^(yes|no)[.!]?$/i.test(key.trim())){yn++;bad.push(c.id);}
        const L=tx.map(t=>t.length);if(L[g.ci]===Math.max(...L)&&L.filter(x=>x===L[g.ci]).length===1)keyLongest++;
        if(L[g.ci]===Math.min(...L)&&L.filter(x=>x===L[g.ci]).length===1)keyShortest++;
        const endP=tx.map(t=>/[.]$/.test(t.trim()));if(endP[g.ci]&&endP.filter(Boolean).length===1)keyEndsPeriodOnly++;});
      return {n,lt4,dup,bareYesNoKey:yn,keyUniquelyLongest:keyLongest,keyUniquelyShortest:keyShortest,keyOnlyOptionEndingInPeriod:keyEndsPeriodOnly,bad:bad.slice(0,10)};})()""")

    # ---- seminal page: N/A PubMed links
    go('#/seminal')
    R['checks']['seminal_na_links'] = pg.evaluate("[...document.querySelectorAll('#view-container a')].filter(a=>/pubmed\\.ncbi\\.nlm\\.nih\\.gov\\/(N\\/A|undefined|null)?\\/?$/.test(a.href)).length")
    R['checks']['seminal_rows'] = pg.evaluate("document.querySelectorAll('#view-container tr').length")
    # ---- keyboard reachability
    def focusables(h):
        go(h)
        return pg.evaluate("""(()=>{const all=[...document.querySelectorAll('#sidebar *, #view-container *')];
          const clickable=all.filter(e=>getComputedStyle(e).cursor==='pointer'&&e.offsetParent!==null&&(!e.parentElement||getComputedStyle(e.parentElement).cursor!=='pointer'));
          const reach=clickable.filter(e=>e.tabIndex>=0);return {clickable:clickable.length,tabReachable:reach.length};})()""")
    R['checks']['keyboard'] = {h: focusables(h) for h in ['#/', '#/topics', '#/quiz', '#/citations', '#/flashcards/1', '#/glossary']}
    # ---- search
    def search(q):
        pg.fill('#search-input', ''); pg.wait_for_timeout(250); pg.fill('#search-input', q); pg.wait_for_timeout(450)
        return pg.evaluate("(()=>{const r=document.getElementById('search-results');if(!r||!r.classList.contains('open'))return {open:false};const types=[...r.querySelectorAll('.sr-type')].map(e=>e.textContent);const titles=[...r.querySelectorAll('.sr-title')].map(e=>e.textContent.slice(0,40));return {open:true,n:r.children.length,types:types.join(','),first:titles[0]||r.innerText.slice(0,60)};})()")
    R['checks']['search'] = {q: search(q) for q in ['KN-016', 'septum', 'D07-010', 'zzzzqq']}
    pg.fill('#search-input', '')

    # ---- keyboard: Tab order reaches controls; Enter activates; modal takes and returns focus
    go('#/')
    pg.evaluate("document.activeElement&&document.activeElement.blur()")
    seq=[]
    for i in range(6):
        pg.keyboard.press('Tab'); seq.append(pg.evaluate("(()=>{const a=document.activeElement;return a?(a.tagName+'.'+(a.className||'').toString().split(' ')[0]+(a.id?'#'+a.id:'')):''})()"))
    R['checks']['tab_sequence'] = seq
    go('#/citations')
    R['checks']['kb_modal'] = pg.evaluate("""(()=>{const card=document.querySelector('#view-container .citation-card');if(!card)return 'no card';card.focus();
      const before=document.activeElement===card;card.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));
      const open=!document.getElementById('modal-overlay').classList.contains('hidden');const inModal=document.getElementById('modal-content').contains(document.activeElement);
      document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
      const closed=document.getElementById('modal-overlay').classList.contains('hidden');return {focusable:before,enterOpensModal:open,focusMovedIntoModal:inModal,escCloses:closed,focusReturned:document.activeElement===card};})()""")
    R['checks']['kb_elements'] = pg.evaluate("""(()=>{const o={};['#/','#/topics','#/flashcards/1','#/seminal','#/tutor/TT-D01-01','#/topic/TS-D01-01'].forEach(hh=>{location.hash=hh;route();
      document.querySelectorAll('[data-kb]').forEach(e=>{const k=e.tagName+'.'+String(e.className||'').split(' ')[0]+(e.id?'#'+e.id:'');o[k]=(o[k]||0)+1;});});return o;})()""")
    # ---- contrast of muted text, both themes
    R['checks']['contrast'] = pg.evaluate("""(()=>{function lum(c){const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(m[0])+0.7152*f(m[1])+0.0722*f(m[2]);}
      function bgOf(e){while(e){const b=getComputedStyle(e).backgroundColor;if(b&&!/rgba\(0, 0, 0, 0\)|transparent/.test(b))return b;e=e.parentElement;}return 'rgb(255,255,255)';}
      function ratio(e){const a=lum(getComputedStyle(e).color),b=lum(bgOf(e));return +((Math.max(a,b)+0.05)/(Math.min(a,b)+0.05)).toFixed(2);}
      const out={};['dark','light'].forEach(th=>{document.documentElement.setAttribute('data-theme',th);const o={};
        [['nav-section-label','.nav-section-label'],['nav-badge','.nav-item .nav-badge'],['sidebar-footer','.sidebar-footer']].forEach(([k,sel])=>{const e=document.querySelector(sel);if(e)o[k]=ratio(e);});out[th]=o;});
      return out;})()""")
    # ---- speed drill: unit-matched distractors, feedback, End button
    R['checks']['drill'] = pg.evaluate("""(()=>{let same=0,n=0;KEY_NUMBERS.forEach(k=>{const ch=buildDrillChoices(k);n++;const sig=unitSig(k.value);if(ch.every(c=>unitSig(c.text)===sig))same++;});
      location.hash='#/drill';route();startDrill();const vc=document.getElementById('view-container');
      const endBtn=[...vc.querySelectorAll('button')].some(b=>/End Drill/.test(b.textContent));
      const wrong=[...vc.querySelectorAll('.drill-choice')].find((b,i)=>!S.drill.choices[i].correct);wrong.click();
      const shown=vc.querySelectorAll('.drill-choice.correct').length===1&&vc.querySelectorAll('.drill-choice.incorrect').length===1;
      const stillSame=S.drill.current===0;return {items:n,allFourSameUnit:same,endButton:endBtn,wrongAnswerShowsCorrect:shown,waitsBeforeAdvancing:stillSame};})()""")
    pg.wait_for_timeout(1800)
    R['checks']['drill_advanced'] = pg.evaluate("S.drill&&S.drill.current")
    pg.evaluate("(()=>{[...document.querySelectorAll('#view-container button')].find(b=>/End Drill/.test(b.textContent)).click()})()")
    R['checks']['drill_end'] = pg.evaluate("document.getElementById('view-container').innerText.slice(0,80).replace(/\\n/g,' / ')")
    # ---- title page on a fresh load: version colour, app inert, Enter button focused and visible
    pg2 = ctx.new_page(); pg2.goto(url); pg2.wait_for_timeout(700)
    R['checks']['splash'] = pg2.evaluate("""(()=>{const sv=document.getElementById('splash-version'),btn=document.querySelector('.splash-enter-btn');const r=btn.getBoundingClientRect();
      return {versionText:sv.textContent,versionColor:getComputedStyle(sv).color,appInert:document.getElementById('app').hasAttribute('inert'),enterFocused:document.activeElement===btn,enterVisibleWithoutScroll:r.top>=0&&r.bottom<=innerHeight};})()""")
    pg2.keyboard.press('Enter'); pg2.wait_for_timeout(700)
    R['checks']['splash_after_enter'] = pg2.evaluate("({inert:document.getElementById('app').hasAttribute('inert'),hidden:document.getElementById('splash-overlay').style.display==='none'})")
    pg2.close()

    # ---- every citation reference in the data opens an entry
    R['checks']['citation_resolution'] = pg.evaluate("""(()=>{const G=new Set(CITATIONS.map(c=>c.id)),S2=new Set(SEMINAL_CITATIONS.map(c=>c.id));const bad=[];let n=0;
      CARDS.forEach(c=>(c.back.citations||[]).forEach(ci=>{n++;if(!ci.id||!(G.has(ci.id)||S2.has(ci.id)))bad.push(c.id+':'+(ci.id||ci.short));}));
      KEY_NUMBERS.forEach(k=>expandSourceIds(k.source).forEach(id=>{n++;if(!G.has(id))bad.push(k.id+':'+id);}));
      DEFINITIONS.forEach(d=>expandSourceIds(d.source).forEach(id=>{n++;if(!G.has(id))bad.push(d.id+':'+id);}));
      let free=0;[...TOPICS,...TUTORIALS].forEach(t=>(t.citations||[]).forEach(x=>{n++;const id=typeof x==='string'?x:x.id;if(/^(ASRM|ESHRE|SEM)-/.test(id||'')){if(!(G.has(id)||S2.has(id)))bad.push(t.id+':'+id);}else free++;}));
      const napm=SEMINAL_CITATIONS.filter(s=>s.pmid&&!/^\\d+$/.test(String(s.pmid))).length;
      return {references:n,unresolved:bad.length,examples:bad.slice(0,8),freeTextSources:free,seminalNonNumericPmid:napm,superseded:CITATIONS.filter(c=>c.supersededBy).length};})()""")
    go('#/citations')
    R['checks']['superseded_modal'] = pg.evaluate("""(()=>{showCitationDetail('ASRM-PCD-069');const m=document.getElementById('modal-content');const t=m.innerText;const links=[...m.querySelectorAll('a')].map(a=>a.textContent.slice(0,60)+' => '+a.href.slice(0,90));closeModal();return {hasNote:/Newer edition published/.test(t),links};})()""")
    R['checks']['errors_total'] = len(R['errors'])
    b.close()

print(json.dumps(R, indent=1))
if out: open(out, 'w').write(json.dumps(R, indent=1))
