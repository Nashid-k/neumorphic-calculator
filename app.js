window.addEventListener('DOMContentLoaded', () => {
  const buttons = document.querySelectorAll('.numbers');
  const screen = document.querySelector('.screen');
  const equals = document.querySelector('#btn-equals');

  if (!screen || !equals) return;

  function clearErrorIfNeeded() {
    if (screen.value === 'Enter a value' || screen.value === 'Invalid Expression') {
      screen.value = '';
    }
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      clearErrorIfNeeded();
      const value = button.textContent.trim();
      screen.value = value === 'C' ? '' : `${screen.value}${value}`;
    });
  });

  equals.addEventListener('click', () => {
    if (!screen.value.trim()) {
      screen.value = 'Enter a value';
      return;
    }

    try {
      const result = evaluateExpression(screen.value);
      if (!Number.isFinite(result)) throw new Error('Invalid result');
      screen.value = String(result);
    } catch {
      screen.value = 'Invalid Expression';
    }
  });
});

function evaluateExpression(expression) {
  const tokens = expression.match(/(?:\d+(?:\.\d*)?|\.\d+)|[+*/-]/g);
  if (!tokens || tokens.join('') !== expression.replace(/\s+/g, '')) {
    throw new Error('Invalid expression');
  }

  let index = 0;

  function parseNumber() {
    const sign = tokens[index] === '-' ? -1 : tokens[index] === '+' ? 1 : null;
    if (sign !== null) index += 1;

    const token = tokens[index];
    if (!token || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) {
      throw new Error('Expected a number');
    }
    index += 1;
    return (sign ?? 1) * Number(token);
  }

  function parseProduct() {
    let value = parseNumber();
    while (tokens[index] === '*' || tokens[index] === '/') {
      const operator = tokens[index++];
      const right = parseNumber();
      value = operator === '*' ? value * right : value / right;
    }
    return value;
  }

  function parseSum() {
    let value = parseProduct();
    while (tokens[index] === '+' || tokens[index] === '-') {
      const operator = tokens[index++];
      const right = parseProduct();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  }

  const result = parseSum();
  if (index !== tokens.length) throw new Error('Unexpected input');
  return result;
}
