(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const n of document.querySelectorAll('link[rel="modulepreload"]'))a(n);new MutationObserver(n=>{for(const s of n)if(s.type==="childList")for(const i of s.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&a(i)}).observe(document,{childList:!0,subtree:!0});function r(n){const s={};return n.integrity&&(s.integrity=n.integrity),n.referrerPolicy&&(s.referrerPolicy=n.referrerPolicy),n.crossOrigin==="use-credentials"?s.credentials="include":n.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function a(n){if(n.ep)return;n.ep=!0;const s=r(n);fetch(n.href,s)}})();const x="wtfjs_stats";function T(){return{currentStreak:0,bestStreak:0,totalGames:0,totalCorrect:0,lastPlayedDate:"",history:[]}}function k(){try{const e=localStorage.getItem(x);return e?JSON.parse(e):T()}catch{return T()}}function O(e){localStorage.setItem(x,JSON.stringify(e))}function z(){const e=new Date,t=e.getFullYear(),r=String(e.getMonth()+1).padStart(2,"0"),a=String(e.getDate()).padStart(2,"0");return`${t}-${r}-${a}`}function q(e){return e.lastPlayedDate===z()}function F(e,t){const r=z(),a=new Date;a.setDate(a.getDate()-1);const n=a.toISOString().slice(0,10),i=e.lastPlayedDate===n?e.currentStreak+1:1,c={currentStreak:i,bestStreak:Math.max(e.bestStreak,i),totalGames:e.totalGames+1,totalCorrect:e.totalCorrect+t.score,lastPlayedDate:r,history:[...e.history,t]};return O(c),c}function w(){return{puzzle:null,currentQuestion:0,answers:[],times:[],timerValue:30,screen:"home",isFinished:!1}}async function L(){const e=z(),t="./",r=`${t}puzzles/${e}.json`;try{const n=await fetch(r);if(n.ok)return await n.json()}catch{}const a=await fetch(`${t}puzzles/2026-02-23.json`);return a.ok?await a.json():G(e)}function G(e){return{date:e,day:1,questions:[{id:"q1",language:"javascript",code:"console.log(typeof null);",options:['"null"','"object"','"undefined"',"Error"],correct:1,explanation:`This is one of JavaScript's most famous quirks. typeof null returns "object" due to a historical bug in the language that was never fixed for backward compatibility.`},{id:"q2",language:"python",code:'print(bool("False"))',options:["False","True","Error",'"False"'],correct:1,explanation:'Any non-empty string in Python is truthy. The string "False" has 5 characters, so bool("False") returns True. Only an empty string "" is falsy.'},{id:"q3",language:"javascript",code:"console.log(0.1 + 0.2 === 0.3);",options:["true","false","Error","NaN"],correct:1,explanation:"Due to IEEE 754 floating-point arithmetic, 0.1 + 0.2 = 0.30000000000000004, which is not exactly equal to 0.3. This is a classic gotcha in all languages using floating-point numbers."},{id:"q4",language:"javascript",code:`const a = [1, 2, 3];
a[10] = 99;
console.log(a.length);`,options:["3","4","11","Error"],correct:2,explanation:'Setting a[10] = 99 creates "holes" in the array (indices 3-9 are empty). The length property is always one more than the highest index, so it becomes 11.'},{id:"q5",language:"python",code:`x = [1, 2, 3]
y = x
y.append(4)
print(len(x))`,options:["3","4","Error","[1, 2, 3]"],correct:1,explanation:"In Python, y = x does not create a copy — both variables point to the same list object. When you append to y, you also modify x. So len(x) returns 4."}]}}function H(e,t){if(!e.puzzle)return!1;const r=e.puzzle.questions[e.currentQuestion];return r?t===r.correct:!1}function j(e){const t=e.puzzle,r=e.answers.map((a,n)=>{const s=t.questions[n];return a!==null&&s!==void 0&&a===s.correct});return{date:t.date,day:t.day,score:r.filter(Boolean).length,totalTime:e.times.reduce((a,n)=>a+n,0),answers:r}}function M(e,t){const r=e.answers.map(c=>c?"🟩":"🟥").join(" "),a=Math.floor(e.totalTime/60),n=e.totalTime%60,s=`${a}:${String(n).padStart(2,"0")}`;return[`WTF.js Day #${e.day} 🧠`,"",r,`${e.score}/5 ⏱️ ${s}`,"","Do you really know your code?","👉 wtfjs.dev"].join(`
`)}async function N(e){try{return await navigator.clipboard.writeText(e),!0}catch{const t=document.createElement("textarea");t.value=e,t.style.position="fixed",t.style.opacity="0",document.body.appendChild(t),t.select();try{return document.execCommand("copy"),!0}catch{return!1}finally{document.body.removeChild(t)}}}const A={javascript:"JS",typescript:"TS",python:"Python",go:"Go",rust:"Rust"},Q={javascript:"javascript",typescript:"typescript",python:"python",go:"go",rust:"rust"};function B(e,t,r,a,n,s,i,c,d){switch(t.screen){case"home":V(e,r,t,n);break;case"question":W(e,t,s);break;case"explanation":Y(e,t,i);break;case"result":_(e,t,r,c,d);break}}function V(e,t,r,a){var s;const n=r.isFinished;e.innerHTML=`
    <div class="screen home-screen">
      <div class="logo-container">
        <h1 class="logo">&lt; W T F . j s &gt;</h1>
        <p class="tagline">Do you really know your code?</p>
      </div>

      ${t.currentStreak>0?`
        <div class="streak-badge">
          <span class="streak-fire">🔥</span>
          <span class="streak-count">${t.currentStreak}</span>
          <span class="streak-label">day streak</span>
        </div>
      `:""}

      <button class="btn btn-primary btn-play" id="btn-play" ${n?"disabled":""}>
        ${n?"✅ Played Today":"▶ PLAY TODAY'S SET"}
      </button>

      ${t.totalGames>0?`
        <div class="stats-mini">
          <div class="stat-item">
            <span class="stat-value">${t.totalGames}</span>
            <span class="stat-label">Played</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">${t.totalGames>0?Math.round(t.totalCorrect/(t.totalGames*5)*100):0}%</span>
            <span class="stat-label">Accuracy</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">${t.bestStreak}</span>
            <span class="stat-label">Best Streak</span>
          </div>
        </div>
      `:""}
    </div>
  `,n||(s=document.getElementById("btn-play"))==null||s.addEventListener("click",a)}function W(e,t,r,a){const n=t.puzzle,s=n.questions[t.currentQuestion],i=A[s.language]||s.language,c=n.questions.map((l,u)=>{if(u<t.currentQuestion){const h=t.answers[u],y=n.questions[u],f=h!==null&&h===y.correct;return`<span class="dot ${f?"dot-correct":"dot-wrong"}">${f?"🟩":"🟥"}</span>`}return u===t.currentQuestion?'<span class="dot dot-current">●</span>':'<span class="dot dot-pending">○</span>'}).join(""),d=C(s.code,s.language);e.innerHTML=`
    <div class="screen question-screen">
      <div class="question-header">
        <span class="progress-text">${t.currentQuestion+1}/${n.questions.length}</span>
        <span class="lang-badge">${i}</span>
        <span class="timer ${t.timerValue<=10?"timer-danger":""}" id="timer">⏱️ ${t.timerValue}</span>
      </div>
      <div class="progress-dots">${c}</div>

      <div class="code-block">
        <div class="code-lang-tag">${s.language}</div>
        <pre><code>${d}</code></pre>
      </div>

      <p class="question-prompt">What will this code output?</p>

      <div class="options-grid">
        ${s.options.map((l,u)=>`
          <button class="btn-option" data-index="${u}" id="option-${u}">
            <code>${g(l)}</code>
          </button>
        `).join("")}
      </div>
    </div>
  `,document.querySelectorAll(".btn-option").forEach((l,u)=>{l.style.animationDelay=`${u*.08}s`}),document.querySelectorAll(".btn-option").forEach(l=>{l.addEventListener("click",()=>{const u=parseInt(l.dataset.index||"0",10);r(u)})})}function Y(e,t,r){var l;const a=t.puzzle,n=a.questions[t.currentQuestion],s=t.answers[t.currentQuestion],i=s!==null&&s===n.correct,c=s===null,d=n.options[n.correct];e.innerHTML=`
    <div class="screen explanation-screen">
      <div class="answer-verdict ${i?"verdict-correct":"verdict-wrong"}">
        ${c?"⏰ Time's Up!":i?"✅ Correct!":"❌ Wrong!"}
      </div>

      <div class="answer-reveal">
        <span class="answer-label">Answer:</span>
        <code class="answer-value">${g(d)}</code>
      </div>

      <div class="explanation-card">
        <p>${g(n.explanation)}</p>
      </div>

      <button class="btn btn-primary" id="btn-next">
        ${t.currentQuestion<a.questions.length-1?"▶ NEXT QUESTION":"🏁 SEE RESULTS"}
      </button>
    </div>
  `,(l=document.getElementById("btn-next"))==null||l.addEventListener("click",r)}function _(e,t,r,a,n){var $,E;const s=t.puzzle,i=J(t),c=i.answers.map(v=>v?"🟩":"🟥").join(" "),d=Math.floor(i.totalTime/60),l=i.totalTime%60,u=`${d}:${String(l).padStart(2,"0")}`,h=new Date,y=new Date(h);y.setDate(y.getDate()+1),y.setHours(0,0,0,0);const f=y.getTime()-h.getTime(),R=Math.floor(f/36e5),P=Math.floor(f%36e5/6e4);e.innerHTML=`
    <div class="screen result-screen">
      <h1 class="logo logo-small">&lt; W T F . j s &gt;</h1>
      <p class="result-subtitle">Day #${s.day} Complete!</p>

      <div class="emoji-grid">${c}</div>

      <div class="result-stats">
        <div class="result-score">${i.score} / ${s.questions.length}</div>
        <div class="result-time">⏱️ ${u}</div>
        ${r.currentStreak>0?`<div class="result-streak">🔥 ${r.currentStreak} day streak</div>`:""}
      </div>

      <button class="btn btn-primary" id="btn-share">📋 SHARE YOUR SCORE</button>
      <button class="btn btn-secondary" id="btn-review">📖 REVIEW ANSWERS</button>

      <p class="next-puzzle-timer">Next puzzle in: ${R}h ${P}m</p>
    </div>
  `,($=document.getElementById("btn-share"))==null||$.addEventListener("click",()=>{a();const v=document.getElementById("btn-share");v&&(v.textContent="✅ Copied!",setTimeout(()=>{v.textContent="📋 SHARE YOUR SCORE"},2e3))}),(E=document.getElementById("btn-review"))==null||E.addEventListener("click",n)}function U(e,t,r){var s;const n=t.puzzle.questions.map((i,c)=>{const d=t.answers[c],l=d!==null&&d===i.correct,u=C(i.code,i.language);return`
      <div class="review-item ${l?"review-correct":"review-wrong"}">
        <div class="review-header">
          <span class="review-num">#${c+1}</span>
          <span class="lang-badge">${A[i.language]||i.language}</span>
          <span class="review-verdict">${l?"🟩":"🟥"}</span>
        </div>
        <div class="code-block code-block-small">
          <pre><code>${u}</code></pre>
        </div>
        <div class="review-answer">
          <strong>Answer:</strong> <code>${g(i.options[i.correct])}</code>
          ${d!=null&&d!==i.correct?` — You picked: <code>${g(i.options[d]??"—")}</code>`:d==null?" — ⏰ Timed out":""}
        </div>
        <p class="review-explanation">${g(i.explanation)}</p>
      </div>
    `}).join("");e.innerHTML=`
    <div class="screen review-screen">
      <h2 class="review-title">📖 Answer Review</h2>
      ${n}
      <button class="btn btn-secondary" id="btn-back">← Back to Results</button>
    </div>
  `,(s=document.getElementById("btn-back"))==null||s.addEventListener("click",r)}function C(e,t){try{const r=Q[t]||"plaintext";return hljs.highlight(e,{language:r}).value}catch{return g(e)}}function g(e){const t=document.createElement("div");return t.textContent=e,t.innerHTML}function J(e){const t=e.puzzle,r=e.answers.map((a,n)=>{const s=t.questions[n];return a!==null&&s!==void 0&&a===s.correct});return{date:t.date,day:t.day,score:r.filter(Boolean).length,totalTime:e.times.reduce((a,n)=>a+n,0),answers:r}}let o=w(),p=k(),b=null;const D=document.getElementById("app");function K(e){o=e(o),m()}function m(){B(D,o,p,K,X,Z,te,ne,se)}function I(){S(),o.timerValue=30,b=setInterval(()=>{o.timerValue--;const e=document.getElementById("timer");e&&(e.textContent=`⏱️ ${o.timerValue}`,o.timerValue<=10&&e.classList.add("timer-danger")),o.timerValue<=0&&(S(),ee())},1e3)}function S(){b!==null&&(clearInterval(b),b=null)}async function X(){if(q(p))return;const e=await L();o={...w(),puzzle:e,screen:"question",answers:[],times:[],timerValue:30},m(),I()}function Z(e){if(!o.puzzle||o.screen!=="question")return;S();const t=30-o.timerValue,r=H(o,e);document.querySelectorAll(".btn-option").forEach(n=>{const s=n,i=parseInt(s.dataset.index||"0",10);s.style.pointerEvents="none",i===o.puzzle.questions[o.currentQuestion].correct?s.classList.add("option-correct"):i===e&&!r&&s.classList.add("option-wrong")}),o.answers=[...o.answers,e],o.times=[...o.times,t],setTimeout(()=>{o.screen="explanation",m()},800)}function ee(){!o.puzzle||o.screen!=="question"||(o.answers=[...o.answers,null],o.times=[...o.times,30],o.screen="explanation",m())}function te(){if(o.puzzle)if(o.currentQuestion<o.puzzle.questions.length-1)o.currentQuestion++,o.screen="question",o.timerValue=30,m(),I();else{S(),o.isFinished=!0,o.screen="result";const e=j(o);p=F(p,e),m()}}async function ne(){if(!o.puzzle)return;const e=j(o),t=M(e,o.puzzle);await N(t)}function se(){U(D,o,()=>{o.screen="result",m()})}async function oe(){if(p=k(),q(p)){const e=await L(),t=p.history[p.history.length-1];t?o={...w(),puzzle:e,isFinished:!0,screen:"result",answers:t.answers.map((r,a)=>{var n;return r?((n=e.questions[a])==null?void 0:n.correct)??0:-1}),times:Array(e.questions.length).fill(Math.floor(t.totalTime/e.questions.length))}:o={...w(),isFinished:!0}}m()}oe();
