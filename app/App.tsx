import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';

import { PROTOTYPE_HTML } from './src/prototypeHtml';

// Couleur de fond du prototype (--app), pour que les bords de l'écran s'y fondent.
const BACKGROUND = '#2a0c15';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        <WebView
          style={styles.webview}
          // Une adresse de base donne une origine à la page : sans elle, la sauvegarde (localStorage) ne marche pas.
          source={{ html: PROTOTYPE_HTML, baseUrl: 'https://ostrakon.local/' }}
          originWhitelist={['*']}
          domStorageEnabled
          javaScriptEnabled
          bounces={false}
          overScrollMode="never"
          setSupportMultipleWindows={false}
          allowsBackForwardNavigationGestures={false}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: BACKGROUND },
  webview: { flex: 1, backgroundColor: BACKGROUND },
});
