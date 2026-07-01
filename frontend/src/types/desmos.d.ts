export interface DesmosCalculatorOptions {
  keypad?: boolean
  expressions?: boolean
  settingsMenu?: boolean
  zoomButtons?: boolean
  expressionsTopbar?: boolean
  border?: boolean
  lockViewport?: boolean
  fontSize?: number
  invertedColors?: boolean
  language?: string
}

export interface DesmosCalculatorInstance {
  destroy: () => void
  resize: () => void
  setBlank: () => void
  focusFirstExpression: () => void
}

export interface DesmosAPI {
  GraphingCalculator: (
    element: HTMLElement,
    options?: DesmosCalculatorOptions,
  ) => DesmosCalculatorInstance
  ScientificCalculator?: (
    element: HTMLElement,
    options?: DesmosCalculatorOptions,
  ) => DesmosCalculatorInstance
}

declare global {
  interface Window {
    Desmos?: DesmosAPI
  }
}

export {}
