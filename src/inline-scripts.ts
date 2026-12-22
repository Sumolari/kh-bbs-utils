// Inline scripts of src/layouts/Base.astro: they run before the first paint and before the bundled
// scripts.
export const THEME_STORAGE_KEY = "kh-bbs-utils.theme";

// Runs in <head> before the first paint, so the page never shows the wrong theme.
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

// Runs right after the theme radios: the static HTML cannot know the saved theme, so it always checks
// "system". The radios have the theme as their value.
export const THEME_SWITCH_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});var i=document.querySelector('[data-theme-switch] input[value="'+(t==="light"||t==="dark"?t:"system")+'"]');if(i)i.checked=true}catch(e){}`;

// Runs before the ClientRouter script, so its popstate listener runs first: when the page shows the
// history entry (an in-page tab or ?low=1 change), src/components/navigation.ts handles it and the
// ClientRouter does not load the page again.
export const POPSTATE_SCRIPT = `if(!window.khPopstateHook){window.khPopstateHook=function(){return false};addEventListener("popstate",function(e){if(window.khPopstateHook(e))e.stopImmediatePropagation()},true)}`;
