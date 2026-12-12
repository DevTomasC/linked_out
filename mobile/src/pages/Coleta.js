// Andamento da busca: um numero grande, o que esta sendo feito agora e os botoes de controle.
import { ActivityIndicator, View } from "react-native";
import { descreverLocal } from "../services/normalizacao";
import { cores, estilos, fonte } from "../styles";
import Botao from "../components/Botao";
import Texto from "../components/Texto";
import Tela from "../components/Tela";

export default function Coleta({ busca, carregando, etapa, aviso, onParar, onCancelar, onVerNavegador, onVoltar }) {
  const linhas = Object.entries(busca.progresso);
  const total = linhas.reduce((soma, [, n]) => soma + n, 0);
  const falhou = busca.status === "erro";
  const parando = etapa === "Parando...";
  const cancelando = etapa === "Cancelando...";
  const encerrando = parando || cancelando; // enquanto encerra, os outros botoes ficam desligados

  return (
    <Tela
      titulo={falhou ? "A busca não terminou" : "Buscando empresas..."}
      subtitulo={descreverLocal(busca)}
      aviso={aviso}
      rodape={
        carregando ? (
          <>
            <Botao
              texto={parando ? "Parando..." : "Parar e ver o que achou"}
              onPress={onParar}
              carregando={parando}
              desabilitado={encerrando}
            />
            <Botao texto="Ver o navegador" variante="secundario" onPress={onVerNavegador} desabilitado={encerrando} />
            <Botao
              texto={cancelando ? "Cancelando..." : "Cancelar busca"}
              variante="perigo"
              onPress={onCancelar}
              carregando={cancelando}
              desabilitado={encerrando}
            />
          </>
        ) : (
          <Botao texto="Voltar ao início" onPress={onVoltar} />
        )
      }
    >
      <View style={[estilos.card, { marginTop: 22, alignItems: "center", paddingVertical: 28 }]}>
        <Texto style={{ ...fonte.negrito, fontSize: 64, lineHeight: 72, color: cores.marinho }}>{total}</Texto>
        <Texto style={{ fontSize: 18, color: cores.suave }}>
          {total === 1 ? "empresa encontrada" : "empresas encontradas"}
        </Texto>
      </View>

      {carregando && (
        <View style={[estilos.linha, { marginBottom: 20, alignItems: "flex-start" }]}>
          <ActivityIndicator color={cores.marinho} style={{ marginTop: 2 }} />
          <Texto style={{ flex: 1, fontSize: 17, lineHeight: 24, color: cores.suave }}>{etapa || "Preparando..."}</Texto>
        </View>
      )}

      {!!busca.erro && (
        <View style={estilos.aviso}>
          <Texto style={estilos.avisoTexto}>{busca.erro}</Texto>
        </View>
      )}

      {linhas.length > 1 && (
        <View style={estilos.card}>
          <Texto style={[estilos.rotulo, { marginBottom: 6 }]}>Por tipo de empresa</Texto>
          {linhas.map(([area, n], i) => (
            <View
              key={area}
              style={[
                estilos.linhaEntre,
                { paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderTopColor: cores.linha },
              ]}
            >
              <Texto style={{ flex: 1, fontSize: 17 }}>{area}</Texto>
              <Texto style={{ ...fonte.semi, fontSize: 17 }}>{n}</Texto>
            </View>
          ))}
        </View>
      )}

      {carregando && (
        <Texto style={[estilos.ajuda, { fontSize: 15 }]}>
          Se o Google pedir para provar que você não é um robô, toque em “Ver o navegador” e resolva por lá.
          Para parar sem perder nada, use “Parar e ver o que achou”. “Cancelar busca” descarta tudo.
        </Texto>
      )}
    </Tela>
  );
}
