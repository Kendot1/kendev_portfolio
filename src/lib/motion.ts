// Resolve the browser preference before paint and track changes while open.
export const motionInitializationScript = `(function(){var media=matchMedia('(prefers-reduced-motion: reduce)'),root=document.documentElement;function apply(){root.dataset.motion=media.matches?'reduce':'full'}apply();media.addEventListener('change',apply)})()`;
