package in.opsyl.academe;

import android.content.*;
import android.graphics.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.*;
import androidx.webkit.*;
import androidx.credentials.*;
import androidx.credentials.exceptions.GetCredentialException;
import com.google.android.libraries.identity.googleid.*;
import java.util.Collections;
import java.util.Scanner;

public final class MainActivity extends ComponentActivity {
    private static final String HOST = "acade-me.vercel.app";
    private static final String ORIGIN = "https://" + HOST;
    private static final int BLUE = 0xff0753ce, PINK = 0xfff7dcef;
    private FrameLayout root;
    private WebView site, intro;
    private Button retry;
    private ValueCallback<Uri[]> chooser;
    private boolean opening = true, failed, authenticating;
    private final Runnable loadTimeout = this::timeout;
    private long earliest;
    private final CancellationSignal cancellation = new CancellationSignal();

    private static boolean internal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equalsIgnoreCase(uri.getHost())
            && (uri.getPort() == -1 || uri.getPort() == 443) && uri.getUserInfo() == null;
    }

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        Window window = getWindow();
        WindowCompat.setDecorFitsSystemWindows(window, false);
        window.setStatusBarColor(Color.TRANSPARENT);
        window.setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 29) {
            window.setStatusBarContrastEnforced(false);
            window.setNavigationBarContrastEnforced(false);
        }
        root = new FrameLayout(this);
        root.setBackground(new android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM,
                new int[]{PINK,0xfff5f5f7,0xffffebdc}));
        setContentView(root);
        site = new WebView(this);
        root.addView(site);
        ViewCompat.setOnApplyWindowInsetsListener(root, (v, insets) -> {
            var safe = insets.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout() | WindowInsetsCompat.Type.ime());
            var lp = (FrameLayout.LayoutParams) site.getLayoutParams();
            if (lp.topMargin != safe.top || lp.bottomMargin != safe.bottom ||
                lp.leftMargin != safe.left || lp.rightMargin != safe.right) {
                lp.setMargins(safe.left, safe.top, safe.right, safe.bottom);
                site.setLayoutParams(lp);
            }
            return WindowInsetsCompat.CONSUMED;
        });

        intro = new WebView(this);
        intro.setBackgroundColor(BLUE);
        intro.getSettings().setAllowFileAccess(false);
        intro.getSettings().setAllowContentAccess(false);
        root.addView(intro);
        try (Scanner html = new Scanner(getAssets().open("intro.html"), "UTF-8")) {
            intro.loadDataWithBaseURL(null, html.useDelimiter("\\A").next(), "text/html", "UTF-8", null);
        } catch (java.io.IOException ignored) { /* Solid brand color fallback */ }
        earliest = SystemClock.uptimeMillis() + 1850;
        retry = new Button(this);
        retry.setText("Unable to load AcadeMe. Tap to retry");
        retry.setVisibility(View.GONE);
        retry.setOnClickListener(v -> {
            retry.setVisibility(View.GONE);
            failed = false;
            site.loadUrl(ORIGIN + "/");
            root.removeCallbacks(loadTimeout); root.postDelayed(loadTimeout, 15000);
        });
        root.addView(retry, new FrameLayout.LayoutParams(-2,-2,Gravity.CENTER));
        site.setBackgroundColor(PINK);
        WebSettings cfg = site.getSettings();
        cfg.setJavaScriptEnabled(true);
        cfg.setDomStorageEnabled(true);
        cfg.setAllowFileAccess(false);
        cfg.setAllowContentAccess(false);
        cfg.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        cfg.setUserAgentString(cfg.getUserAgentString() + " AcadeMeAndroid/2");
        // Older deployed pages read Notification.permission without a feature check.
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            WebViewCompat.addDocumentStartJavaScript(site,
                "if (!('Notification' in window)) window.Notification = {permission:'denied',requestPermission:async()=> 'denied'};",
                Collections.singleton(ORIGIN));
        }
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            WebViewCompat.addWebMessageListener(site, "AcadeMeIdentity", Collections.singleton(ORIGIN),
                (view, message, origin, mainFrame, reply) -> {
                    if (mainFrame && internal(origin) && "google".equals(message.getData())) google(reply);
                });
        }
        site.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                if (!req.isForMainFrame()) return false;
                if (internal(req.getUrl())) return false;
                if (req.hasGesture() || req.isRedirect()) external(req.getUrl());
                return true;
            }
            @Override public void onPageCommitVisible(WebView v, String url) {
                if (internal(Uri.parse(url)) && !failed) {
                    retry.setVisibility(View.GONE);
                    if (opening) waitForScreen();
                    else root.removeCallbacks(loadTimeout);
                }
            }
            @Override public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame()) showRetry();
            }
            @Override public void onReceivedHttpError(WebView v, WebResourceRequest req, WebResourceResponse response) {
                if (req.isForMainFrame() && response.getStatusCode() >= 400) showRetry();
            }
        });
        site.setDownloadListener((url,ua,disposition,type,length) -> external(Uri.parse(url)));
        site.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (chooser != null) chooser.onReceiveValue(null);
                chooser = callback;
                try {
                    startActivityForResult(params.createIntent(), 42);
                    return true;
                } catch (ActivityNotFoundException e) { chooser = null; return false; }
            }
        });
        getOnBackPressedDispatcher().addCallback(this,new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                if (site.canGoBack() && !failed) site.goBack();
                else finish();
            }
        });
        root.removeCallbacks(loadTimeout); root.postDelayed(loadTimeout,15000);
        site.loadUrl(ORIGIN + "/");
    }

    private void waitForScreen() {
        if (!opening || failed || isDestroyed()) return;
        site.evaluateJavascript("Boolean(document.querySelector('#root')?.childElementCount && location.pathname !== '/')", ready -> {
            if (failed || !opening || isDestroyed()) return;
            if ("true".equals(ready)) root.postDelayed(this::reveal,Math.max(0,earliest-SystemClock.uptimeMillis()));
            else root.postDelayed(this::waitForScreen,120);
        });
    }
    private void reveal() {
        if (!opening || failed || isDestroyed()) return;
        opening = false;
        root.removeCallbacks(loadTimeout);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(),root);
        bars.setAppearanceLightStatusBars(true);
        bars.setAppearanceLightNavigationBars(true);
        intro.animate().alpha(0).setDuration(260).withEndAction(() -> {
            root.removeView(intro);
            intro.destroy();
            intro = null;
        }).start();
    }
    private void timeout() {
        if (!isDestroyed()) showRetry();
    }
    private void showRetry() {
        failed = true;
        retry.setVisibility(View.VISIBLE);
    }
    private void external(Uri uri) {
        String scheme = uri.getScheme();
        if (!"https".equals(scheme) && !"mailto".equals(scheme) && !"tel".equals(scheme)) return;
        try {
            startActivity(new Intent("tel".equals(scheme) ? Intent.ACTION_DIAL : Intent.ACTION_VIEW, uri));
        } catch (ActivityNotFoundException e) { Toast.makeText(this,"No compatible app found",Toast.LENGTH_SHORT).show(); }
    }
    @Override protected void onActivityResult(int code,int result,Intent data) {
        super.onActivityResult(code,result,data);
        if (code == 42 && chooser != null) {
            Uri[] uris = WebChromeClient.FileChooserParams.parseResult(result,data);
            if (uris != null) for (Uri u : uris) {
                if (!"content".equals(u.getScheme())) { uris = null; break; }
            }
            chooser.onReceiveValue(uris);
            chooser = null;
        }
    }

    private void google(JavaScriptReplyProxy reply) {
        if (authenticating) return;
        if (BuildConfig.GOOGLE_CLIENT.isEmpty()) { reply.postMessage("unconfigured"); return; }
        authenticating = true;
        var option = new GetSignInWithGoogleOption.Builder(BuildConfig.GOOGLE_CLIENT).build();
        var request = new GetCredentialRequest.Builder().addCredentialOption(option).build();
        CredentialManager.create(this).getCredentialAsync(this, request, cancellation,
                androidx.core.content.ContextCompat.getMainExecutor(this),
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
            @Override public void onResult(GetCredentialResponse result) {
                authenticating = false;
                if (isDestroyed()) return;
                try {
                    var token = GoogleIdTokenCredential.createFrom(result.getCredential().getData()).getIdToken();
                    reply.postMessage(token);
                } catch (Exception e) { reply.postMessage("failed"); }
            }
            @Override public void onError(GetCredentialException err) {
                authenticating = false;
                if (!isDestroyed()) reply.postMessage("failed");
            }
        });
    }

    @Override protected void onDestroy() {
        root.removeCallbacks(loadTimeout);
        cancellation.cancel();
        if (chooser != null) chooser.onReceiveValue(null);
        root.removeAllViews();
        if (intro != null) { intro.animate().cancel(); intro.destroy(); }
        site.destroy();
        super.onDestroy();
    }
}
