package ma.englishbilarabi.test;
import android.app.*; import android.content.*; import android.os.*; import android.speech.RecognizerIntent; import android.speech.tts.TextToSpeech; import android.webkit.*;
import java.util.*;
import android.view.*; import android.widget.LinearLayout;
import com.google.android.gms.ads.*; import com.google.android.gms.ads.interstitial.*;
import com.google.android.ump.*;
public class Main extends Activity {
  WebView web; TextToSpeech tts; LinearLayout root; InterstitialAd inter; boolean adsStarted;
  // موافقة المستخدم (أوروبا) قبل طلب أي إعلان
  void askConsent() {
    final ConsentInformation info = UserMessagingPlatform.getConsentInformation(this);
    info.requestConsentInfoUpdate(this, new ConsentRequestParameters.Builder().build(),
      new ConsentInformation.OnConsentInfoUpdateSuccessListener() { public void onConsentInfoUpdateSuccess() {
        UserMessagingPlatform.loadAndShowConsentFormIfRequired(Main.this, new ConsentForm.OnConsentFormDismissedListener() {
          public void onConsentFormDismissed(FormError e) { if (info.canRequestAds()) startAds(); } });
      } },
      new ConsentInformation.OnConsentInfoUpdateFailureListener() { public void onConsentInfoUpdateFailure(FormError e) { if (info.canRequestAds()) startAds(); } });
    if (info.canRequestAds()) startAds();
  }
  void startAds() {
    if (adsStarted) return; adsStarted = true;
    MobileAds.initialize(this);
    AdView banner = new AdView(this);
    int width = (int) (getResources().getDisplayMetrics().widthPixels / getResources().getDisplayMetrics().density);
    banner.setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(this, width));
    banner.setAdUnitId(getString(R.string.banner_id));
    root.addView(banner);
    banner.loadAd(new AdRequest.Builder().build());
    loadInter();
  }
  void loadInter() {
    InterstitialAd.load(this, getString(R.string.inter_id), new AdRequest.Builder().build(), new InterstitialAdLoadCallback() {
      @Override public void onAdLoaded(InterstitialAd ad) { inter = ad; }
      @Override public void onAdFailedToLoad(LoadAdError e) { inter = null; }
    });
  }
  void next() { web.evaluateJavascript("window.afterAd && afterAd()", null); }
  void showInter() {
    if (inter == null) { if (adsStarted) loadInter(); next(); return; }
    inter.setFullScreenContentCallback(new FullScreenContentCallback() {
      @Override public void onAdDismissedFullScreenContent() { next(); loadInter(); }
      @Override public void onAdFailedToShowFullScreenContent(AdError e) { next(); loadInter(); }
    });
    inter.show(this); inter = null;
  }
  public void onCreate(Bundle b) {
    super.onCreate(b);
    tts = new TextToSpeech(this, new TextToSpeech.OnInitListener() { public void onInit(int s) { if (s == TextToSpeech.SUCCESS) tts.setLanguage(Locale.US); } });
    web = new WebView(this);
    root = new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL);
    root.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
    // أندرويد 15+: نخلي المحتوى والإعلان بعيدين على أشرطة النظام
    root.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() { public WindowInsets onApplyWindowInsets(View v, WindowInsets i) {
      if (Build.VERSION.SDK_INT >= 30) { android.graphics.Insets b = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.ime()); v.setPadding(b.left, b.top, b.right, b.bottom); }
      return i; } });
    setContentView(root);
    web.getSettings().setJavaScriptEnabled(true); web.getSettings().setDomStorageEnabled(true);
    web.addJavascriptInterface(new Bridge(), "Android");
    web.loadUrl("file:///android_asset/index.html");
    askConsent();
    if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 1);
  }
  class Bridge {
    @JavascriptInterface public void levelDone() { runOnUiThread(new Runnable() { public void run() { showInter(); } }); }
    @JavascriptInterface public void speak(String text, boolean slow) { tts.setSpeechRate(slow ? 0.5f : 0.9f); tts.speak(text, TextToSpeech.QUEUE_FLUSH, null, "w"); }
    @JavascriptInterface public void listen() {
      try { startActivityForResult(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-US"), 2); }
      catch (Exception e) { say(""); }
    }
    // تنبيه يومي حوالي السابعة مساءً
    @JavascriptInterface public void remind(boolean on, int hour, String text) {
      AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
      PendingIntent p = PendingIntent.getBroadcast(Main.this, 1, new Intent(Main.this, Remind.class).putExtra("text", text), 0x04000000 | PendingIntent.FLAG_UPDATE_CURRENT);
      am.cancel(p);
      if (!on) return;
      Calendar c = Calendar.getInstance(); c.set(Calendar.HOUR_OF_DAY, hour); c.set(Calendar.MINUTE, 0);
      c.add(Calendar.DATE, 1);
      am.setInexactRepeating(AlarmManager.RTC_WAKEUP, c.getTimeInMillis(), AlarmManager.INTERVAL_DAY, p);
    }
    @JavascriptInterface public void share(String text) { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null)); }
  }
  void say(final String text) { runOnUiThread(new Runnable() { public void run() { web.evaluateJavascript("window.heard && heard(" + org.json.JSONObject.quote(text) + ")", null); } }); }
  protected void onActivityResult(int code, int result, Intent d) {
    if (code != 2) return;
    ArrayList<String> r = d == null ? null : d.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
    say(r == null || r.isEmpty() ? "" : r.get(0));
  }
  protected void onDestroy() { tts.shutdown(); super.onDestroy(); }
}
