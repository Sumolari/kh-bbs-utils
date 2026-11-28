// No React imports: the server layout imports this file.
export const THEME_STORAGE_KEY = "kh-bbs-utils.theme";

// Runs in <head> before the first paint, so the page never shows the wrong theme.
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
