const ua = navigator.userAgent.toLowerCase();

export const isMac = ua.includes("mac") && !ua.includes("windows");
export const isWindows = ua.includes("windows");
export const isLinux = ua.includes("linux") && !ua.includes("android");

export const modKey = isMac ? "⌘" : "Ctrl";
export const altKey = isMac ? "⌥" : "Alt";
export const shiftKey = isMac ? "⇧" : "Shift";
