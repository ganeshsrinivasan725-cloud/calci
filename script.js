(function(){
  const exprEl = document.getElementById('expression');
  const resultEl = document.getElementById('result');
  let expression = '';

  function sanitizeForEval(s){
    return s.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').replace(/%/g,'/100');
  }

  function computeRealtime(){
    if(!expression) { resultEl.textContent = ''; return }
    try{
      const sanitized = sanitizeForEval(expression);
      const val = Function('return ('+sanitized+')')();
      if(val===Infinity || Number.isNaN(val)) { resultEl.textContent = ''; return }
      resultEl.textContent = val;
    }catch(e){
      resultEl.textContent = '';
    }
  }

  function updateScreen(){
    exprEl.textContent = expression || '0';
    computeRealtime();
  }

  function append(char){
    // prevent two operators in a row (except minus for negative)
    const last = expression.slice(-1);
    const ops = ['+','−','×','÷','%','-','*','/'];
    if(ops.includes(char) && ops.includes(last)){
      // replace last operator
      expression = expression.slice(0,-1) + char;
    } else {
      expression += char;
    }
    updateScreen();
  }

  function clearAll(){ expression=''; updateScreen(); }
  function backspace(){ expression = expression.slice(0,-1); updateScreen(); }

  function evaluate(){
    if(!expression) return;
    try{
      const sanitized = sanitizeForEval(expression);
      let val = Function('return ('+sanitized+')')();
      if(typeof val === 'number' && !Number.isFinite(val)) throw new Error('bad');
      // trim long floats
      if(typeof val === 'number'){
        val = Math.round((val + Number.EPSILON) * 1e12)/1e12;
      }
      expression = String(val);
      updateScreen();
    }catch(e){
      resultEl.textContent = 'Error';
      setTimeout(()=>{ resultEl.textContent=''; },900);
    }
  }

  // click handling
  document.querySelectorAll('.btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const v = btn.dataset.value;
      const action = btn.dataset.action;
      if(action==='clear') clearAll();
      else if(action==='backspace') backspace();
      else if(action==='equals') evaluate();
      else if(v) append(v);
    });
  });

  // keyboard support
  window.addEventListener('keydown', (e)=>{
    const key = e.key;
    if((/^[0-9]$/).test(key)) { append(key); e.preventDefault(); }
    else if(key === '.') append('.');
    else if(key === 'Enter' || key === '=') { evaluate(); e.preventDefault(); }
    else if(key === 'Backspace') { backspace(); e.preventDefault(); }
    else if(key === 'Escape') { clearAll(); e.preventDefault(); }
    else if(key === '+') append('+');
    else if(key === '-') append('−');
    else if(key === '*') append('×');
    else if(key === '/') append('÷');
    else if(key === '%') append('%');
  });

  // init
  updateScreen();
})();
