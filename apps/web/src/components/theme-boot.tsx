// Boot inline script — aplica .dark no <html> antes do React hidratar
// pra evitar flash de tema errado. Conteúdo é constante.

const BOOT_SCRIPT = `(function(){try{var s=localStorage.getItem('poke-tcg.theme');var p=window.matchMedia('(prefers-color-scheme: dark)').matches;var t=s||(p?'dark':'light');if(t==='dark')document.documentElement.classList.add('dark');}catch(e){}})();`;

export function ThemeBoot() {
  return <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />;
}
