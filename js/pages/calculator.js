const MAX_DISPLAY_LENGTH = 14;

export function createCalculatorPage() {
  const page = document.createElement("section");
  page.className = "calculator-page window-page";
  page.tabIndex = 0;

  const calculator = document.createElement("div");
  calculator.className = "calculator";

  const screen = document.createElement("div");
  screen.className = "calculator__screen";
  screen.setAttribute("aria-live", "polite");

  const expression = document.createElement("div");
  expression.className = "calculator__expression";
  expression.textContent = "";

  const display = document.createElement("output");
  display.className = "calculator__display";
  display.textContent = "0";

  screen.append(expression, display);

  const keypad = document.createElement("div");
  keypad.className = "calculator__keypad";

  const state = {
    displayValue: "0",
    storedValue: null,
    pendingOperator: null,
    waitingForOperand: false,
    expressionText: ""
  };

  const buttons = [
    { label: "C", action: "clear", variant: "utility" },
    { label: "⌫", action: "backspace", variant: "utility" },
    { label: "%", action: "percent", variant: "utility" },
    { label: "÷", action: "operator", value: "/", variant: "operator" },

    { label: "7", action: "digit", value: "7" },
    { label: "8", action: "digit", value: "8" },
    { label: "9", action: "digit", value: "9" },
    { label: "×", action: "operator", value: "*", variant: "operator" },

    { label: "4", action: "digit", value: "4" },
    { label: "5", action: "digit", value: "5" },
    { label: "6", action: "digit", value: "6" },
    { label: "−", action: "operator", value: "-", variant: "operator" },

    { label: "1", action: "digit", value: "1" },
    { label: "2", action: "digit", value: "2" },
    { label: "3", action: "digit", value: "3" },
    { label: "+", action: "operator", value: "+", variant: "operator" },

    { label: "±", action: "toggle-sign", variant: "utility" },
    { label: "0", action: "digit", value: "0" },
    { label: ".", action: "decimal" },
    { label: "=", action: "equals", variant: "equals" }
  ];

  buttons.forEach((buttonConfig) => {
    const button = document.createElement("button");
    button.className = getButtonClassName(buttonConfig.variant);
    button.type = "button";
    button.textContent = buttonConfig.label;
    button.dataset.action = buttonConfig.action;

    if (buttonConfig.value) {
      button.dataset.value = buttonConfig.value;
    }

    button.addEventListener("click", () => {
      handleCalculatorInput(buttonConfig, state);
      renderCalculator(state, expression, display);
    });

    keypad.append(button);
  });

  page.addEventListener("keydown", (event) => {
    const inputConfig = getKeyboardInput(event);

    if (!inputConfig) {
      return;
    }

    event.preventDefault();
    handleCalculatorInput(inputConfig, state);
    renderCalculator(state, expression, display);
  });

  calculator.append(screen, keypad);
  page.append(calculator);

  requestAnimationFrame(() => {
    page.focus();
  });

  return page;
}

function getButtonClassName(variant) {
  const classNames = ["calculator__button"];

  if (variant) {
    classNames.push(`calculator__button--${variant}`);
  }

  return classNames.join(" ");
}

function handleCalculatorInput(input, state) {
  switch (input.action) {
    case "digit":
      inputDigit(state, input.value);
      return;
    case "decimal":
      inputDecimal(state);
      return;
    case "operator":
      inputOperator(state, input.value);
      return;
    case "equals":
      inputEquals(state);
      return;
    case "clear":
      clearCalculator(state);
      return;
    case "backspace":
      backspace(state);
      return;
    case "toggle-sign":
      toggleSign(state);
      return;
    case "percent":
      inputPercent(state);
      return;
    default:
      throw new Error(`Unknown calculator action: ${input.action}`);
  }
}

function inputDigit(state, digit) {
  if (state.displayValue === "Error") {
    clearCalculator(state);
  }

  if (state.waitingForOperand) {
    state.displayValue = digit;
    state.waitingForOperand = false;
    return;
  }

  if (state.displayValue === "0") {
    state.displayValue = digit;
    return;
  }

  if (state.displayValue.replace("-", "").replace(".", "").length >= MAX_DISPLAY_LENGTH) {
    return;
  }

  state.displayValue += digit;
}

function inputDecimal(state) {
  if (state.displayValue === "Error") {
    clearCalculator(state);
  }

  if (state.waitingForOperand) {
    state.displayValue = "0.";
    state.waitingForOperand = false;
    return;
  }

  if (!state.displayValue.includes(".")) {
    state.displayValue += ".";
  }
}

function inputOperator(state, operator) {
  const currentValue = Number(state.displayValue);

  if (!Number.isFinite(currentValue)) {
    clearCalculator(state);
    return;
  }

  if (state.storedValue === null) {
    state.storedValue = currentValue;
  } else if (state.pendingOperator) {
    const result = calculate(state.storedValue, currentValue, state.pendingOperator);

    if (result === null) {
      setError(state);
      return;
    }

    state.storedValue = result;
    state.displayValue = formatNumber(result);
  }

  state.pendingOperator = operator;
  state.waitingForOperand = true;
  state.expressionText = `${formatNumber(state.storedValue)} ${getOperatorSymbol(operator)}`;
}

function inputEquals(state) {
  if (!state.pendingOperator || state.storedValue === null) {
    return;
  }

  const currentValue = Number(state.displayValue);
  const result = calculate(state.storedValue, currentValue, state.pendingOperator);

  if (result === null) {
    setError(state);
    return;
  }

  state.expressionText =
    `${formatNumber(state.storedValue)} ${getOperatorSymbol(state.pendingOperator)} ${formatNumber(currentValue)} =`;

  state.displayValue = formatNumber(result);
  state.storedValue = null;
  state.pendingOperator = null;
  state.waitingForOperand = true;
}

function inputPercent(state) {
  if (state.displayValue === "Error") {
    clearCalculator(state);
    return;
  }

  const currentValue = Number(state.displayValue);

  if (!Number.isFinite(currentValue)) {
    setError(state);
    return;
  }

  state.displayValue = formatNumber(currentValue / 100);
}

function toggleSign(state) {
  if (state.displayValue === "Error" || state.displayValue === "0") {
    return;
  }

  state.displayValue = state.displayValue.startsWith("-")
    ? state.displayValue.slice(1)
    : `-${state.displayValue}`;
}

function backspace(state) {
  if (state.waitingForOperand || state.displayValue === "Error") {
    state.displayValue = "0";
    state.waitingForOperand = false;
    return;
  }

  if (state.displayValue.length <= 1 || state.displayValue === "-0") {
    state.displayValue = "0";
    return;
  }

  state.displayValue = state.displayValue.slice(0, -1);
}

function clearCalculator(state) {
  state.displayValue = "0";
  state.storedValue = null;
  state.pendingOperator = null;
  state.waitingForOperand = false;
  state.expressionText = "";
}

function calculate(leftValue, rightValue, operator) {
  switch (operator) {
    case "+":
      return leftValue + rightValue;
    case "-":
      return leftValue - rightValue;
    case "*":
      return leftValue * rightValue;
    case "/":
      return rightValue === 0 ? null : leftValue / rightValue;
    default:
      throw new Error(`Unsupported operator: ${operator}`);
  }
}

function setError(state) {
  state.displayValue = "Error";
  state.storedValue = null;
  state.pendingOperator = null;
  state.waitingForOperand = true;
  state.expressionText = "";
}

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    return "Error";
  }

  const roundedValue = Number.parseFloat(value.toPrecision(12));
  const text = String(roundedValue);

  if (text.length <= MAX_DISPLAY_LENGTH) {
    return text;
  }

  return roundedValue.toExponential(6);
}

function getOperatorSymbol(operator) {
  const symbols = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷"
  };

  return symbols[operator] ?? operator;
}

function renderCalculator(state, expression, display) {
  expression.textContent = state.expressionText;
  display.textContent = state.displayValue;
}

function getKeyboardInput(event) {
  const keyMap = {
    "0": { action: "digit", value: "0" },
    "1": { action: "digit", value: "1" },
    "2": { action: "digit", value: "2" },
    "3": { action: "digit", value: "3" },
    "4": { action: "digit", value: "4" },
    "5": { action: "digit", value: "5" },
    "6": { action: "digit", value: "6" },
    "7": { action: "digit", value: "7" },
    "8": { action: "digit", value: "8" },
    "9": { action: "digit", value: "9" },
    ".": { action: "decimal" },
    ",": { action: "decimal" },
    "+": { action: "operator", value: "+" },
    "-": { action: "operator", value: "-" },
    "*": { action: "operator", value: "*" },
    "/": { action: "operator", value: "/" },
    Enter: { action: "equals" },
    "=": { action: "equals" },
    Escape: { action: "clear" },
    Backspace: { action: "backspace" },
    "%": { action: "percent" }
  };

  return keyMap[event.key] ?? null;
}