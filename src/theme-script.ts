// No React imports: the server layout imports this file.
export const THEME_STORAGE_KEY = "kh-bbs-utils.theme";

// Runs in <head> before the first paint, so the page never shows the wrong theme.
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

// Runs right after the theme radios, before React starts: the server cannot read the saved theme, so
// its HTML always checks "system". The radios have the theme as their value.
export const THEME_SWITCH_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});var i=document.currentScript.previousElementSibling.querySelector('input[value="'+(t==="light"||t==="dark"?t:"system")+'"]');if(i)i.checked=true}catch(e){}`;
