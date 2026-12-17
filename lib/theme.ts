export type Theme = "light" | "dark";
export const THEME_KEY = "prcuisa-theme";

/**
 * Runs in <head> before first paint: stored choice, else the OS preference.
 * Kept tiny and dependency-free; storage access is guarded (private mode can throw).
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}})();`;

/**
 * Adds `splash` to <html> on the first page load of a browser session (skipped with reduced motion, in the CMS and on
 * blog pages, so readers and ad crawlers land straight on the article) and locks scrolling
 * until the splash lifts. The `splash` class stays: the splash ends with visibility:hidden,
 * and idle loops use it to offset their start.
 */
export const splashInitScript = `(function(){try{var p=location.pathname;if(p.indexOf("/keystatic")===0||p.indexOf("/blog")===0||sessionStorage.getItem("prcuisa-splash")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;sessionStorage.setItem("prcuisa-splash","1");var d=document.documentElement;d.classList.add("splash","splash-lock");setTimeout(function(){d.classList.remove("splash-lock")},2500)}catch(e){}})();`;

/** Counts the splash percentage 0→100 over 2s with the same easing as the bar. Runs right after the splash markup. */
export const splashCounterScript = `(function(){var d=document.documentElement;if(!d.classList.contains("splash"))return;var el=document.getElementById("splash-pct");if(!el)return;var s=performance.now();function f(t){var p=Math.min(1,(t-s)/2000);var e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;el.textContent=Math.round(e*100)+"%";if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)})();`;
