// WebView controlado por codigo. Fica escondido durante a coleta; o usuario pode
// mostra-lo (para ver o que esta acontecendo ou resolver um CAPTCHA do Google).
import { useEffect, useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { WebView } from "react-native-webview";
import { navegador } from "../services/navegador";
import { cores, fonte } from "../styles";
import Texto from "./Texto";

// User-Agent de desktop: o Maps mobile tem outro layout e nao tem a lista (role="feed") que a coleta le.
const USER_AGENT =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

export default function Navegador({ visivel, onFechar }) {
  const web = useRef(null);
  const pendentes = useRef(new Map()); // id -> { resolve, reject }
  const carga = useRef(null); // espera de carregamento de pagina
  const contador = useRef(0);
  const driverRef = useRef(null);
  const pronto = useRef(false); // true depois que a WebView carregou a primeira pagina

  useEffect(() => {
    driverRef.current = {
      ir(url) {
        return new Promise((resolve, reject) => {
          const timer = setTimeout(() => {
            carga.current = null;
            reject(new Error("Tempo esgotado ao carregar a pagina."));
          }, 30000);
          carga.current = () => {
            clearTimeout(timer);
            resolve();
          };
          web.current.injectJavaScript(`window.location.assign(${JSON.stringify(url)}); true;`);
        });
      },

      executar(expressao) {
        return new Promise((resolve, reject) => {
          const id = ++contador.current;
          const timer = setTimeout(() => {
            pendentes.current.delete(id);
            reject(new Error("A pagina nao respondeu a tempo."));
          }, 60000);
          pendentes.current.set(id, {
            resolve: (v) => (clearTimeout(timer), resolve(v)),
            reject: (e) => (clearTimeout(timer), reject(e)),
          });
          web.current.injectJavaScript(`(async () => {
            try {
              const v = await (${expressao});
              window.ReactNativeWebView.postMessage(JSON.stringify({ id: ${id}, ok: true, v }));
            } catch (e) {
              window.ReactNativeWebView.postMessage(JSON.stringify({ id: ${id}, ok: false, erro: String(e) }));
            }
          })(); true;`);
        });
      },
    };
    return () => navegador.registrar(null);
  }, []);

  function aoReceberMensagem(evento) {
    let msg;
    try {
      msg = JSON.parse(evento.nativeEvent.data);
    } catch {
      return;
    }
    const espera = pendentes.current.get(msg.id);
    if (!espera) return;
    pendentes.current.delete(msg.id);
    if (msg.ok) espera.resolve(msg.v);
    else espera.reject(new Error(msg.erro));
  }

  function aoTerminarCarga() {
    // so avisa os servicos que o navegador esta pronto depois do primeiro carregamento
    if (!pronto.current) {
      pronto.current = true;
      navegador.registrar(driverRef.current);
      return;
    }
    if (carga.current) {
      const concluir = carga.current;
      carga.current = null;
      concluir();
    }
  }

  return (
    <View style={visivel ? estilos.visivel : estilos.escondido} pointerEvents={visivel ? "auto" : "none"}>
      {visivel && (
        <View style={estilos.barra}>
          <Texto style={estilos.barraTitulo}>Navegador interno</Texto>
          <Pressable onPress={onFechar} style={estilos.esconder} hitSlop={8}>
            <Texto style={estilos.esconderTexto}>Esconder</Texto>
          </Pressable>
        </View>
      )}
      <WebView
        style={{ flex: 1 }}
        ref={web}
        source={{ uri: "about:blank" }}
        userAgent={USER_AGENT}
        javaScriptEnabled
        domStorageEnabled
        thirdPartyCookiesEnabled
        onMessage={aoReceberMensagem}
        onLoadEnd={aoTerminarCarga}
        nestedScrollEnabled
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  // escondido, mas com tamanho de tela de verdade (um WebView de 1px quebra o layout do Maps)
  escondido: { position: "absolute", top: 0, left: 0, width: 400, height: 700, opacity: 0, zIndex: -1 },
  visivel: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "60%",
    borderTopWidth: 3,
    borderTopColor: cores.marinho,
    backgroundColor: "white",
  },
  barra: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: cores.papel,
  },
  barraTitulo: { ...fonte.semi, fontSize: 17 },
  esconder: { backgroundColor: cores.marinho, borderRadius: 8, paddingVertical: 10, paddingHorizontal: 18 },
  esconderTexto: { ...fonte.semi, color: "#fff", fontSize: 16 },
});
