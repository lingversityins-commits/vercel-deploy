const display  = document.getElementById('result');
const exprEl   = document.getElementById('expression');

let current    = '0';
let previous   = '';
let operator   = null;
let waitNext   = false;
let justEvaled = false;

function updateDisplay(animate = true) {
  const len = current.replace('-', '').replace('.', '').length;
  display.className = 'result' + (len > 9 ? ' small' : '');
  display.textContent = formatNum(current);
  if (animate) {
    display.classList.remove('pulse');
    void display.offsetWidth;
    display.classList.add('pulse');
  }
}

function formatNum(str) {
  if (str === 'Error') return 'Error';
  const [int, dec] = str.split('.');
  const formatted = parseInt(int, 10).toLocaleString('en-US');
  return dec !== undefined ? formatted + '.' + dec : formatted;
}

function setExpr(str) { exprEl.textContent = str; }

function calc(a, op, b) {
  a = parseFloat(a); b = parseFloat(b);
  if (op === '+') return a + b;
  if (op === '−') return a - b;
  if (op === '×') return a * b;
  if (op === '÷') return b === 0 ? 'Error' : a / b;
}

function clean(n) {
  if (n === 'Error') return 'Error';
  return parseFloat(n.toPrecision(12)).toString();
}

function handleDigit(val) {
  if (justEvaled)  { current = val; justEvaled = false; }
  else if (waitNext) { current = val; waitNext = false; }
  else current = current === '0' ? val : current + val;
  updateDisplay();
}

function handleOperator(op) {
  if (operator && !waitNext) {
    const res = calc(previous, operator, current);
    current = clean(res);
    setExpr(formatNum(previous) + ' ' + operator + ' ' + formatNum(current) + ' ' + op);
    previous = current;
  } else {
    previous = current;
    setExpr(formatNum(current) + ' ' + op);
  }
  operator   = op;
  waitNext   = true;
  justEvaled = false;
  updateDisplay(false);
}

function handleEquals() {
  if (!operator) return;
  const expr = formatNum(previous) + ' ' + operator + ' ' + formatNum(current) + ' =';
  const res  = calc(previous, operator, current);
  current    = clean(res);
  setExpr(expr);
  operator   = null;
  waitNext   = false;
  justEvaled = true;
  updateDisplay();
}

function handleClear() {
  current = '0'; previous = ''; operator = null;
  waitNext = false; justEvaled = false;
  setExpr(''); updateDisplay(false);
}

function handleSign() {
  current = (parseFloat(current) * -1).toString();
  updateDisplay();
}

function handlePercent() {
  current = (parseFloat(current) / 100).toString();
  updateDisplay();
}

function handleDecimal() {
  if (waitNext) { current = '0.'; waitNext = false; }
  else if (!current.includes('.')) current += '.';
  updateDisplay(false);
}

// Button clicks + ripple effect
document.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', e => {
    const r = document.createElement('span');
    r.className = 'ripple';
    const rect = btn.getBoundingClientRect();
    r.style.left = (e.clientX - rect.left - 4) + 'px';
    r.style.top  = (e.clientY - rect.top - 4) + 'px';
    btn.appendChild(r);
    setTimeout(() => r.remove(), 400);

    const { action, value } = btn.dataset;
    if (action === 'digit')    handleDigit(value);
    if (action === 'operator') handleOperator(value);
    if (action === 'equals')   handleEquals();
    if (action === 'clear')    handleClear();
    if (action === 'sign')     handleSign();
    if (action === 'percent')  handlePercent();
    if (action === 'decimal')  handleDecimal();
  });
});

// Keyboard support
const keyMap = {
  '0':'0','1':'1','2':'2','3':'3','4':'4',
  '5':'5','6':'6','7':'7','8':'8','9':'9',
  '/':'÷','*':'×','-':'−','+':'+',
  'Enter':'=','=':'=','.':'.','Escape':'AC',
  'Backspace':'back','%':'%'
};

document.addEventListener('keydown', e => {
  const k = keyMap[e.key];
  if (!k) return;
  e.preventDefault();

  if ('0123456789'.includes(k))  handleDigit(k);
  else if ('÷×−+'.includes(k))  handleOperator(k);
  else if (k === '=')            handleEquals();
  else if (k === 'AC')           handleClear();
  else if (k === '.')            handleDecimal();
  else if (k === '%')            handlePercent();
  else if (k === 'back') {
    if (current.length > 1) current = current.slice(0, -1);
    else current = '0';
    updateDisplay();
  }

  // Flash matching button
  const sel = [...document.querySelectorAll('button')].find(b =>
    (b.dataset.value === k) ||
    (b.dataset.action === 'equals'  && k === '=') ||
    (b.dataset.action === 'clear'   && k === 'AC') ||
    (b.dataset.action === 'decimal' && k === '.')
  );
  if (sel) {
    sel.style.filter = 'brightness(1.5)';
    setTimeout(() => sel.style.filter = '', 120);
  }
});

updateDisplay(false);
