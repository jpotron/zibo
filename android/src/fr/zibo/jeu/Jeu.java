package fr.zibo.jeu;

import android.Manifest;
import android.app.Activity;
import android.content.pm.PackageManager;
import android.os.*;
import android.speech.tts.TextToSpeech;
import android.webkit.*;
import java.io.ByteArrayInputStream;
import java.io.InputStream;
import java.util.*;

/** Affiche le jeu contenu dans l'application, mis à jour à l'ouverture depuis GitHub quand il y a du réseau (MiseAJour). */
public class Jeu extends Activity {
  static final String HOTE = "appassets.androidplatform.net";
  static final Map<String, String> TYPES = new HashMap<>();
  static { String[] t = { "html", "text/html", "js", "text/javascript", "mjs", "text/javascript", "css", "text/css", "json", "application/json", "webmanifest", "application/manifest+json", "png", "image/png", "wasm", "application/wasm" }; for (int i = 0; i < t.length; i += 2) TYPES.put(t[i], t[i + 1]); }
  WebView vue; PermissionRequest demande; TextToSpeech voix; volatile boolean voixPrete;
  final Handler horloge = new Handler(Looper.getMainLooper()); MiseAJour maj; boolean lance; long quitte;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
    voix = new TextToSpeech(this, e -> voixPrete = e == TextToSpeech.SUCCESS);
    vue = new WebView(this); vue.setBackgroundColor(0xff1c1650); setContentView(vue);
    WebSettings s = vue.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false);
    s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100);
    vue.addJavascriptInterface(new Secours(), "ZiboAndroid");
    vue.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return fichier(r); }
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !HOTE.equals(r.getUrl().getHost()); }
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { recreate(); return true; }
    });
    vue.setWebChromeClient(new WebChromeClient() {
      @Override public void onPermissionRequest(PermissionRequest r) {
        boolean micro = Arrays.asList(r.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE) && HOTE.equals(r.getOrigin().getHost());
        if (!micro) { r.deny(); return; }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) { accorder(r); return; }
        if (demande != null) demande.deny();
        demande = r; requestPermissions(new String[] { Manifest.permission.RECORD_AUDIO }, 1);
      }
      @Override public void onPermissionRequestCanceled(PermissionRequest r) { if (demande == r) demande = null; }
    });
    try {
      String t = "" + getPackageManager().getPackageInfo(getPackageName(), 0).lastUpdateTime;
      maj = new MiseAJour("jpotron/zibo", new java.io.File(getNoBackupFilesDir(), "maj"), t, getAssets().open("empreintes.txt"), c -> getAssets().open("jeu/" + c));
    } catch (Exception e) { maj = null; }   // la copie contenue dans l'application suffit
    demarrer();
  }

  /** Au plus 3 s d'attente (8 s si une nouvelle version arrive), puis la page s'ouvre ; une mise à jour plus longue servira à la prochaine ouverture. */
  void demarrer() {
    horloge.postDelayed(() -> { if (maj == null || !maj.nouveau) lancer(false); }, 3000); horloge.postDelayed(() -> lancer(false), 8000);
    new Thread(() -> { boolean n = maj != null && maj.verifier(plafond()); runOnUiThread(() -> lancer(n)); }).start();
  }
  void lancer(boolean maJour) { if (lance || isDestroyed()) return; lance = true; if (maJour) maj.activer(); vue.loadUrl("https://" + HOTE + "/index.html"); }
  long plafond() { try { return getSystemService(android.net.ConnectivityManager.class).isActiveNetworkMetered() ? 20000000L : Long.MAX_VALUE; } catch (Exception e) { return 20000000L; } }

  static void accorder(PermissionRequest r) { r.grant(new String[] { PermissionRequest.RESOURCE_AUDIO_CAPTURE }); }

  @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
    if (demande == null) return;
    if (r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED) accorder(demande); else demande.deny();
    demande = null;
  }

  WebResourceResponse fichier(WebResourceRequest r) {
    Map<String, String> h = new HashMap<>();
    h.put("Cross-Origin-Opener-Policy", "same-origin"); h.put("Cross-Origin-Embedder-Policy", "require-corp"); h.put("Cross-Origin-Resource-Policy", "same-origin"); h.put("Cache-Control", "no-cache");
    try {
      if (!HOTE.equals(r.getUrl().getHost())) throw new java.io.FileNotFoundException();
      String c = r.getUrl().getPath().substring(1); if (c.isEmpty()) c = "index.html";
      InputStream i = maj == null || c.equals("android.js") ? getAssets().open("jeu/" + c) : maj.ouvrir(c);
      if (c.equals("index.html")) i = new ByteArrayInputStream(MiseAJour.texte(i).replaceFirst("<script", "<script src=\"android.js\"></script>\n<script").getBytes("UTF-8"));
      String t = TYPES.get(c.substring(c.lastIndexOf('.') + 1));
      return new WebResourceResponse(t == null ? "application/octet-stream" : t, t != null && t.startsWith("text/") ? "utf-8" : null, 200, "OK", h, i);
    } catch (Exception e) { return new WebResourceResponse("text/plain", "utf-8", 404, "Absent", h, new ByteArrayInputStream(new byte[0])); }
  }

  /** Voix du téléphone, pour les rares textes qui ne sont pas enregistrés. */
  class Secours {
    @JavascriptInterface public boolean dire(String texte, String langue, float vitesse) {
      if (!voixPrete || voix.setLanguage(Locale.forLanguageTag(langue)) < 0) return false;
      voix.setSpeechRate(vitesse); return voix.speak(texte, TextToSpeech.QUEUE_FLUSH, null, "z") == TextToSpeech.SUCCESS;
    }
    @JavascriptInterface public boolean parle() { return voixPrete && voix.isSpeaking(); }
    @JavascriptInterface public void taire() { if (voixPrete) voix.stop(); }
  }

  @Override public void onBackPressed() { moveTaskToBack(true); }
  @Override protected void onPause() { super.onPause(); if (voixPrete) voix.stop(); vue.onPause(); quitte = SystemClock.elapsedRealtime(); }
  @Override protected void onResume() { super.onResume(); vue.onResume();
    // Revenu après plus de 10 minutes : on regarde s'il y a du nouveau.
    if (lance && maj != null && quitte > 0 && SystemClock.elapsedRealtime() - quitte > 600000) { quitte = 0; new Thread(() -> { if (maj.verifier(plafond())) runOnUiThread(() -> { if (isDestroyed()) return; maj.activer(); vue.reload(); }); }).start(); }
  }
  @Override protected void onDestroy() { horloge.removeCallbacksAndMessages(null); voix.shutdown(); vue.destroy(); super.onDestroy(); }
}
