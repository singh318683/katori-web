package com.ikshana.pateela;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // Edge-to-edge is required on Android 15+ for targetSdk 35/36.
        // Call this before the Capacitor bridge creates the WebView so
        // safe-area insets are available to the page CSS.
        EdgeToEdge.enable(this);
        super.onCreate(savedInstanceState);
    }
}
