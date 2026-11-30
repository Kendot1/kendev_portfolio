export type KeyDef60 = {
  code: string;
  label: string;
  subLabel?: string;
  u: number;
  isLarge?: boolean;
  isModifier?: boolean;
};

// 60% ANSI mechanical keyboard layout (5 rows, 61 keys, exactly 15u per row)
export const ANSI_60_ROWS: KeyDef60[][] = [
  // Row 1: Esc, 1-0, -, =, Backspace (14 keys, 15u)
  [
    { code: "Escape", label: "ESC", subLabel: "`", u: 1, isModifier: true },
    { code: "Digit1", label: "1", subLabel: "!", u: 1 },
    { code: "Digit2", label: "2", subLabel: "@", u: 1 },
    { code: "Digit3", label: "3", subLabel: "#", u: 1 },
    { code: "Digit4", label: "4", subLabel: "$", u: 1 },
    { code: "Digit5", label: "5", subLabel: "%", u: 1 },
    { code: "Digit6", label: "6", subLabel: "^", u: 1 },
    { code: "Digit7", label: "7", subLabel: "&", u: 1 },
    { code: "Digit8", label: "8", subLabel: "*", u: 1 },
    { code: "Digit9", label: "9", subLabel: "(", u: 1 },
    { code: "Digit0", label: "0", subLabel: ")", u: 1 },
    { code: "Minus", label: "-", subLabel: "_", u: 1 },
    { code: "Equal", label: "=", subLabel: "+", u: 1 },
    { code: "Backspace", label: "BACKSPACE", u: 2, isLarge: true, isModifier: true },
  ],
  // Row 2: Tab, QWERTY, [, ], \ (14 keys, 15u)
  [
    { code: "Tab", label: "TAB", u: 1.5, isLarge: true, isModifier: true },
    { code: "KeyQ", label: "Q", u: 1 },
    { code: "KeyW", label: "W", u: 1 },
    { code: "KeyE", label: "E", u: 1 },
    { code: "KeyR", label: "R", u: 1 },
    { code: "KeyT", label: "T", u: 1 },
    { code: "KeyY", label: "Y", u: 1 },
    { code: "KeyU", label: "U", u: 1 },
    { code: "KeyI", label: "I", u: 1 },
    { code: "KeyO", label: "O", u: 1 },
    { code: "KeyP", label: "P", u: 1 },
    { code: "BracketLeft", label: "[", subLabel: "{", u: 1 },
    { code: "BracketRight", label: "]", subLabel: "}", u: 1 },
    { code: "Backslash", label: "\\", subLabel: "|", u: 1.5, isModifier: true },
  ],
  // Row 3: Caps, Home Row, Enter (13 keys, 15u)
  [
    { code: "CapsLock", label: "CAPS", u: 1.75, isLarge: true, isModifier: true },
    { code: "KeyA", label: "A", u: 1 },
    { code: "KeyS", label: "S", u: 1 },
    { code: "KeyD", label: "D", u: 1 },
    { code: "KeyF", label: "F", u: 1 },
    { code: "KeyG", label: "G", u: 1 },
    { code: "KeyH", label: "H", u: 1 },
    { code: "KeyJ", label: "J", u: 1 },
    { code: "KeyK", label: "K", u: 1 },
    { code: "KeyL", label: "L", u: 1 },
    { code: "Semicolon", label: ";", subLabel: ":", u: 1 },
    { code: "Quote", label: "'", subLabel: "\"", u: 1 },
    { code: "Enter", label: "ENTER", u: 2.25, isLarge: true, isModifier: true },
  ],
  // Row 4: Left Shift, Bottom Row, Right Shift (12 keys, 15u)
  [
    { code: "ShiftLeft", label: "SHIFT", u: 2.25, isLarge: true, isModifier: true },
    { code: "KeyZ", label: "Z", u: 1 },
    { code: "KeyX", label: "X", u: 1 },
    { code: "KeyC", label: "C", u: 1 },
    { code: "KeyV", label: "V", u: 1 },
    { code: "KeyB", label: "B", u: 1 },
    { code: "KeyN", label: "N", u: 1 },
    { code: "KeyM", label: "M", u: 1 },
    { code: "Comma", label: ",", subLabel: "<", u: 1 },
    { code: "Period", label: ".", subLabel: ">", u: 1 },
    { code: "Slash", label: "/", subLabel: "?", u: 1 },
    { code: "ShiftRight", label: "SHIFT", u: 2.75, isLarge: true, isModifier: true },
  ],
  // Row 5: Modifiers & Space (8 keys, 15u)
  [
    { code: "ControlLeft", label: "CTRL", u: 1.25, isModifier: true },
    { code: "MetaLeft", label: "WIN", u: 1.25, isModifier: true },
    { code: "AltLeft", label: "ALT", u: 1.25, isModifier: true },
    { code: "Space", label: "", u: 6.25, isLarge: true },
    { code: "AltRight", label: "ALT", u: 1.25, isModifier: true },
    { code: "MetaRight", label: "WIN", u: 1.25, isModifier: true },
    { code: "ContextMenu", label: "FN", u: 1.25, isModifier: true },
    { code: "ControlRight", label: "CTRL", u: 1.25, isModifier: true },
  ],
];

export type KeyDef = {
  label: string;
  subLabel?: string;
  code: string;
  char?: string;
  width?: string;
  group?: "alpha" | "fn" | "nav" | "numpad";
};

// 1. Function Row: Esc, F1-F12, PrtSc, ScrLk, Pause
export const FUNCTION_ROW: KeyDef[] = [
  { label: "Esc", code: "Escape", width: "w-[30px] sm:w-[38px]", group: "fn" },
  { label: "F1", code: "F1", group: "fn" },
  { label: "F2", code: "F2", group: "fn" },
  { label: "F3", code: "F3", group: "fn" },
  { label: "F4", code: "F4", group: "fn" },
  { label: "F5", code: "F5", group: "fn" },
  { label: "F6", code: "F6", group: "fn" },
  { label: "F7", code: "F7", group: "fn" },
  { label: "F8", code: "F8", group: "fn" },
  { label: "F9", code: "F9", group: "fn" },
  { label: "F10", code: "F10", group: "fn" },
  { label: "F11", code: "F11", group: "fn" },
  { label: "F12", code: "F12", group: "fn" },
];

export const FUNCTION_NAV: KeyDef[] = [
  { label: "PrtSc", code: "PrintScreen", group: "nav" },
  { label: "ScrLk", code: "ScrollLock", group: "nav" },
  { label: "Pause", code: "Pause", group: "nav" },
];

// 2. Main Alphanumeric Typing Block
export const ALPHA_ROWS: KeyDef[][] = [
  // Row 1: Number Row
  [
    { label: "`", subLabel: "~", code: "Backquote", char: "`", group: "alpha" },
    { label: "1", subLabel: "!", code: "Digit1", char: "1", group: "alpha" },
    { label: "2", subLabel: "@", code: "Digit2", char: "2", group: "alpha" },
    { label: "3", subLabel: "#", code: "Digit3", char: "3", group: "alpha" },
    { label: "4", subLabel: "$", code: "Digit4", char: "4", group: "alpha" },
    { label: "5", subLabel: "%", code: "Digit5", char: "5", group: "alpha" },
    { label: "6", subLabel: "^", code: "Digit6", char: "6", group: "alpha" },
    { label: "7", subLabel: "&", code: "Digit7", char: "7", group: "alpha" },
    { label: "8", subLabel: "*", code: "Digit8", char: "8", group: "alpha" },
    { label: "9", subLabel: "(", code: "Digit9", char: "9", group: "alpha" },
    { label: "0", subLabel: ")", code: "Digit0", char: "0", group: "alpha" },
    { label: "-", subLabel: "_", code: "Minus", char: "-", group: "alpha" },
    { label: "=", subLabel: "+", code: "Equal", char: "=", group: "alpha" },
    { label: "Backspace", code: "Backspace", width: "w-[48px] sm:w-[62px]", group: "alpha" },
  ],
  // Row 2: QWERTY Row
  [
    { label: "Tab", code: "Tab", width: "w-[40px] sm:w-[50px]", group: "alpha" },
    { label: "q", code: "KeyQ", char: "q", group: "alpha" },
    { label: "w", code: "KeyW", char: "w", group: "alpha" },
    { label: "e", code: "KeyE", char: "e", group: "alpha" },
    { label: "r", code: "KeyR", char: "r", group: "alpha" },
    { label: "t", code: "KeyT", char: "t", group: "alpha" },
    { label: "y", code: "KeyY", char: "y", group: "alpha" },
    { label: "u", code: "KeyU", char: "u", group: "alpha" },
    { label: "i", code: "KeyI", char: "i", group: "alpha" },
    { label: "o", code: "KeyO", char: "o", group: "alpha" },
    { label: "p", code: "KeyP", char: "p", group: "alpha" },
    { label: "[", subLabel: "{", code: "BracketLeft", char: "[", group: "alpha" },
    { label: "]", subLabel: "}", code: "BracketRight", char: "]", group: "alpha" },
    { label: "\\", subLabel: "|", code: "Backslash", char: "\\", width: "w-[36px] sm:w-[44px]", group: "alpha" },
  ],
  // Row 3: Home Row
  [
    { label: "Caps", code: "CapsLock", width: "w-[46px] sm:w-[58px]", group: "alpha" },
    { label: "a", code: "KeyA", char: "a", group: "alpha" },
    { label: "s", code: "KeyS", char: "s", group: "alpha" },
    { label: "d", code: "KeyD", char: "d", group: "alpha" },
    { label: "f", code: "KeyF", char: "f", group: "alpha" },
    { label: "g", code: "KeyG", char: "g", group: "alpha" },
    { label: "h", code: "KeyH", char: "h", group: "alpha" },
    { label: "j", code: "KeyJ", char: "j", group: "alpha" },
    { label: "k", code: "KeyK", char: "k", group: "alpha" },
    { label: "l", code: "KeyL", char: "l", group: "alpha" },
    { label: ";", subLabel: ":", code: "Semicolon", char: ";", group: "alpha" },
    { label: "'", subLabel: "\"", code: "Quote", char: "'", group: "alpha" },
    { label: "Enter", code: "Enter", width: "w-[54px] sm:w-[68px]", group: "alpha" },
  ],
  // Row 4: Bottom Row
  [
    { label: "Shift", code: "ShiftLeft", width: "w-[58px] sm:w-[74px]", group: "alpha" },
    { label: "z", code: "KeyZ", char: "z", group: "alpha" },
    { label: "x", code: "KeyX", char: "x", group: "alpha" },
    { label: "c", code: "KeyC", char: "c", group: "alpha" },
    { label: "v", code: "KeyV", char: "v", group: "alpha" },
    { label: "b", code: "KeyB", char: "b", group: "alpha" },
    { label: "n", code: "KeyN", char: "n", group: "alpha" },
    { label: "m", code: "KeyM", char: "m", group: "alpha" },
    { label: ",", subLabel: "<", code: "Comma", char: ",", group: "alpha" },
    { label: ".", subLabel: ">", code: "Period", char: ".", group: "alpha" },
    { label: "/", subLabel: "?", code: "Slash", char: "/", group: "alpha" },
    { label: "Shift", code: "ShiftRight", width: "w-[64px] sm:w-[82px]", group: "alpha" },
  ],
  // Row 5: Modifier & Space Row
  [
    { label: "Ctrl", code: "ControlLeft", width: "w-[38px] sm:w-[46px]", group: "alpha" },
    { label: "Win", code: "MetaLeft", width: "w-[34px] sm:w-[40px]", group: "alpha" },
    { label: "Alt", code: "AltLeft", width: "w-[34px] sm:w-[40px]", group: "alpha" },
    { label: "Space", code: "Space", char: " ", width: "flex-1 min-w-[140px] sm:min-w-[210px]", group: "alpha" },
    { label: "Alt", code: "AltRight", width: "w-[34px] sm:w-[40px]", group: "alpha" },
    { label: "Win", code: "MetaRight", width: "w-[34px] sm:w-[40px]", group: "alpha" },
    { label: "Menu", code: "ContextMenu", width: "w-[34px] sm:w-[40px]", group: "alpha" },
    { label: "Ctrl", code: "ControlRight", width: "w-[38px] sm:w-[46px]", group: "alpha" },
  ],
];

// 3. Navigation & Editing Cluster (Ins/Del/Home/End/PgUp/PgDn + Arrows)
export const NAV_ROWS: KeyDef[][] = [
  [
    { label: "Ins", code: "Insert", group: "nav" },
    { label: "Home", code: "Home", group: "nav" },
    { label: "PgUp", code: "PageUp", group: "nav" },
  ],
  [
    { label: "Del", code: "Delete", group: "nav" },
    { label: "End", code: "End", group: "nav" },
    { label: "PgDn", code: "PageDown", group: "nav" },
  ],
  // Spacer row
  [
    { label: "", code: "Empty1", width: "invisible pointer-events-none", group: "nav" },
    { label: "", code: "Empty2", width: "invisible pointer-events-none", group: "nav" },
    { label: "", code: "Empty3", width: "invisible pointer-events-none", group: "nav" },
  ],
  [
    { label: "", code: "Empty4", width: "invisible pointer-events-none", group: "nav" },
    { label: "↑", code: "ArrowUp", group: "nav" },
    { label: "", code: "Empty5", width: "invisible pointer-events-none", group: "nav" },
  ],
  [
    { label: "←", code: "ArrowLeft", group: "nav" },
    { label: "↓", code: "ArrowDown", group: "nav" },
    { label: "→", code: "ArrowRight", group: "nav" },
  ],
];

// 4. Numeric Keypad Cluster
export const NUMPAD_ROWS: KeyDef[][] = [
  [
    { label: "Num", code: "NumLock", group: "numpad" },
    { label: "/", code: "NumpadDivide", char: "/", group: "numpad" },
    { label: "*", code: "NumpadMultiply", char: "*", group: "numpad" },
    { label: "-", code: "NumpadSubtract", char: "-", group: "numpad" },
  ],
  [
    { label: "7", code: "Numpad7", char: "7", group: "numpad" },
    { label: "8", code: "Numpad8", char: "8", group: "numpad" },
    { label: "9", code: "Numpad9", char: "9", group: "numpad" },
    { label: "+", code: "NumpadAdd", char: "+", group: "numpad" },
  ],
  [
    { label: "4", code: "Numpad4", char: "4", group: "numpad" },
    { label: "5", code: "Numpad5", char: "5", group: "numpad" },
    { label: "6", code: "Numpad6", char: "6", group: "numpad" },
    { label: "", code: "EmptyNumpadAdd", width: "invisible pointer-events-none", group: "numpad" },
  ],
  [
    { label: "1", code: "Numpad1", char: "1", group: "numpad" },
    { label: "2", code: "Numpad2", char: "2", group: "numpad" },
    { label: "3", code: "Numpad3", char: "3", group: "numpad" },
    { label: "↵", code: "NumpadEnter", width: "h-full", group: "numpad" },
  ],
  [
    { label: "0", code: "Numpad0", char: "0", width: "w-[56px] sm:w-[68px]", group: "numpad" },
    { label: ".", code: "NumpadDecimal", char: ".", group: "numpad" },
    { label: "", code: "EmptyNumpadEnter", width: "invisible pointer-events-none", group: "numpad" },
  ],
];
