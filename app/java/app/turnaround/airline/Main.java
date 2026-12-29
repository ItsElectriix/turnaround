package app.turnaround.airline;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.File;
import java.io.InputStream;
import org.json.JSONObject;

/** Shows the game, and swaps in newer signed copies of it from the GitHub repo. */
public class Main extends Activity implements ValueCallback<String> {
  static final String REPO = "https://raw.githubusercontent.com/ItsElectriix/turnaround/main/";
  static final String APK = "https://github.com/ItsElectriix/turnaround/raw/main/Turnaround.apk";
  static final String BACK = "window.appBack?appBack():0";
  private WebView web;
  private SharedPreferences prefs;
  private int bundled;
  private volatile int running;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    prefs = getSharedPreferences("game", MODE_PRIVATE);
    bundled = bundledGame();
    web = new WebView(this);
    web.setBackgroundColor(0);
    web.setVerticalScrollBarEnabled(false);
    web.setOverScrollMode(View.OVER_SCROLL_NEVER);
    web.getSettings().setJavaScriptEnabled(true);
    web.getSettings().setDomStorageEnabled(true);
    web.getSettings().setAllowFileAccess(true); // downloaded games live in the app's private folder
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith("file:///"); }
    });
    web.addJavascriptInterface(new Droid(), "Droid");
    setContentView(web);
    open();
  }

  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { super.onDestroy(); web.destroy(); }

  // Back closes a panel, then goes to the home page, then leaves the app.
  @Override public void onBackPressed() { web.evaluateJavascript(BACK, this); }
  @Override public void onReceiveValue(String v) { if (!"1".equals(v)) finish(); }

  private int bundledGame() {
    try { InputStream in = getAssets().open("game.txt"); return Integer.parseInt(new String(Net.read(in, 20), "UTF-8").trim()); }
    catch (Exception e) { return 0; }
  }
  private File file(int n) { return new File(getFilesDir(), "game-" + n + ".html"); }

  /** The newest game on this phone: the downloaded one, unless the app itself came with a newer one. */
  private int current() {
    int n = prefs.getInt("number", 0);
    return n > bundled && file(n).exists() ? n : bundled;
  }

  /** A downloaded game that fails to start twice in a row is dropped for the one inside the app. */
  private void open() {
    int n = current();
    if (n > bundled) {
      int tries = prefs.getInt("tries", 0);
      if (tries >= 2) {
        file(n).delete();
        prefs.edit().remove("number").putInt("tries", 0).putInt("bad", n).commit();
        n = bundled;
      } else prefs.edit().putInt("tries", tries + 1).commit();
    }
    File[] all = getFilesDir().listFiles();
    if (all != null) for (File f : all) if (f.getName().startsWith("game-") && !f.equals(file(n))) f.delete();
    running = n;
    web.loadUrl(n > bundled ? Uri.fromFile(file(n)).toString() : "file:///android_asset/index.html");
  }

  private void say(final String js) {
    runOnUiThread(new Runnable() { public void run() { if (!isDestroyed()) web.evaluateJavascript(js, null); } });
  }
  private void tell(String state, JSONObject v, boolean app) {
    say("window.appNews&&appNews(" + JSONObject.quote(state) + "," + JSONObject.quote(v == null ? "" : v.optString("name"))
        + "," + JSONObject.quote(v == null ? "" : v.optString("notes")) + "," + app + ")");
  }

  /** Fetches a game, checks it was signed with this app's own key, then keeps it for the next start. */
  private synchronized boolean download(int n) {
    if (current() >= n) return true;
    try {
      byte[] game = Net.get(REPO + "game-" + n + ".html", 4000000), sig = Net.get(REPO + "game-" + n + ".sig", 2000);
      @SuppressWarnings("deprecation")
      byte[] cert = getPackageManager().getPackageInfo(getPackageName(), 64 /* GET_SIGNATURES */).signatures[0].toByteArray();
      if (!Net.genuine(game, sig, cert, n)) return false;
      File part = new File(getFilesDir(), "part");
      java.io.FileOutputStream out = new java.io.FileOutputStream(part);
      try { out.write(game); } finally { out.close(); }
      if (!part.renameTo(file(n))) return false;
      return prefs.edit().putInt("number", n).putInt("tries", 0).commit();
    } catch (Exception e) { return false; }
  }

  private void check() {
    try {
      JSONObject v = new JSONObject(new String(Net.get(REPO + "version.json?t=" + System.currentTimeMillis(), 20000), "UTF-8"));
      int game = v.optInt("game");
      if (v.getInt("code") > getPackageManager().getPackageInfo(getPackageName(), 0).versionCode) tell("ready", v, true);
      else if (game <= running || game == prefs.getInt("bad", 0)) tell("none", null, false);
      else if (v.optInt("loud", game) > running) { waiting = game; tell("ready", v, false); }
      else tell(download(game) ? "quiet" : "offline", v, false);
    } catch (Exception e) { tell("offline", null, false); }
  }
  private volatile int waiting;

  /** What the game page can ask the app to do. Calls arrive on a background thread. */
  private class Droid {
    /** Colours the bars above and below the game to match it. */
    @JavascriptInterface public void bar(final int top, final int bottom, final boolean light) {
      runOnUiThread(new Runnable() { public void run() {
        getWindow().setStatusBarColor(top);
        getWindow().setNavigationBarColor(bottom);
        getWindow().getDecorView().setSystemUiVisibility(light ? 0x2010 : 0x10); // dark icons on the light bars
      } });
    }
    /** Copies a saved airline, so it can be pasted on another device. */
    @JavascriptInterface public void copy(final String text) {
      runOnUiThread(new Runnable() { public void run() {
        ((android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(android.content.ClipData.newPlainText("Turnaround airline", text));
      } });
    }
    /** The page has started properly. */
    @JavascriptInterface public void ok() { prefs.edit().putInt("tries", 0).apply(); }
    @JavascriptInterface public void check() {
      new Thread(new Runnable() { public void run() { Main.this.check(); } }).start();
    }
    @JavascriptInterface public void update() {
      new Thread(new Runnable() { public void run() {
        if (waiting == 0 || !download(waiting)) { tell("failed", null, false); return; }
        runOnUiThread(new Runnable() { public void run() { if (!isDestroyed()) Main.this.open(); } });
      } }).start();
    }
    @JavascriptInterface public void getApp() {
      try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(APK))); } catch (Exception e) { tell("failed", null, true); }
    }
  }
}
