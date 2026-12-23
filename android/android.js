// Ajouté seulement dans l'application Android : pas de service worker (tout est déjà sur le téléphone),
// et la voix du téléphone remplace speechSynthesis, absent de ce mode.
delete Navigator.prototype.serviceWorker;
if (!('speechSynthesis' in window) && window.ZiboAndroid) {
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; this.rate = 1; this.lang = 'fr-FR'; } };
  let suivi = 0;
  window.speechSynthesis = {
    getVoices:() => [], cancel() { clearInterval(suivi); ZiboAndroid.taire(); },
    speak(u) {
      clearInterval(suivi); const fin = () => { clearInterval(suivi); u.onend?.(); };
      if (!ZiboAndroid.dire(u.text, u.lang, u.rate)) return setTimeout(fin, 50);
      let vu = false, n = 0; suivi = setInterval(() => { n++; if (ZiboAndroid.parle()) vu = true; else if (vu || n > 15) fin(); }, 100);
    }
  };
}
