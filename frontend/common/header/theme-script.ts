export const THEME_KEY = "samjho:theme";

/**
 * Runs in <head> before the page paints, so a saved choice never flashes the wrong colours.
 * Without a saved choice the page follows the phone's own light/dark setting.
 */
export const themeScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;
