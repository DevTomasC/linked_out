// Moldura de uma tela: barra no topo, titulo, conteudo que rola e botoes fixos no rodape.
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { cores, estilos, fonte } from "../styles";
import Texto from "./Texto";

/**
 * Moldura de tela. Passando `lista` ({ dados, renderItem, keyExtractor, vazio }) o conteudo vira uma
 * FlatList: so desenha o que esta na tela (muito mais leve com centenas de itens).
 */
export default function Tela({ titulo, subtitulo, passo, onVoltar, rotuloVoltar = "Voltar", aviso, rodape, lista, children }) {
  const cabecalho = (
    <>
      <Texto style={local.titulo}>{titulo}</Texto>
      {!!subtitulo && <Texto style={local.subtitulo}>{subtitulo}</Texto>}
      {!!aviso && (
        <View style={[estilos.aviso, { marginTop: 18, marginBottom: 0 }]}>
          <Texto style={estilos.avisoTexto}>{aviso}</Texto>
        </View>
      )}
      {children}
    </>
  );

  return (
    <View style={estilos.tela}>
      <SafeAreaView edges={["top"]} style={{ backgroundColor: cores.papel }}>
        <View style={local.topo}>
          {onVoltar ? (
            <Pressable onPress={onVoltar} hitSlop={14} style={local.voltar} accessibilityRole="button">
              <Ionicons name="chevron-back" size={26} color={cores.marinho} />
              <Texto style={local.voltarTexto}>{rotuloVoltar}</Texto>
            </Pressable>
          ) : (
            <Texto style={estilos.marca}>LinkedOut</Texto>
          )}
          {passo && (
            <Texto style={local.passo}>
              Passo {passo.atual} de {passo.total}
            </Texto>
          )}
        </View>
        {passo && (
          <View style={local.barra}>
            {Array.from({ length: passo.total }, (_, i) => (
              <View key={i} style={[local.trecho, i < passo.atual && local.trechoCheio]} />
            ))}
          </View>
        )}
      </SafeAreaView>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {lista ? (
          <FlatList
            data={lista.dados}
            renderItem={lista.renderItem}
            keyExtractor={lista.keyExtractor}
            ListHeaderComponent={cabecalho}
            ListEmptyComponent={lista.vazio}
            contentContainerStyle={local.conteudo}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={6}
            maxToRenderPerBatch={6}
            windowSize={7}
            removeClippedSubviews
          />
        ) : (
          <ScrollView contentContainerStyle={local.conteudo} keyboardShouldPersistTaps="handled">
            {cabecalho}
          </ScrollView>
        )}

        {!!rodape && (
          <SafeAreaView edges={["bottom"]} style={local.rodapeFundo}>
            <View style={local.rodape}>{rodape}</View>
          </SafeAreaView>
        )}
      </KeyboardAvoidingView>
    </View>
  );
}

const local = StyleSheet.create({
  topo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    height: 56,
  },
  voltar: { flexDirection: "row", alignItems: "center", marginLeft: -8 },
  voltarTexto: { fontSize: 18, color: cores.marinho },
  passo: { fontSize: 15, color: cores.suave },
  barra: { flexDirection: "row", gap: 6, paddingHorizontal: 20, paddingBottom: 6 },
  trecho: { flex: 1, height: 4, borderRadius: 2, backgroundColor: cores.linhaForte },
  trechoCheio: { backgroundColor: cores.marinho },

  // em telas grandes (tablet) o conteudo nao estica: fica numa coluna centralizada
  conteudo: { padding: 20, paddingTop: 16, paddingBottom: 40, width: "100%", maxWidth: 640, alignSelf: "center" },
  titulo: { ...fonte.negrito, fontSize: 28, lineHeight: 34, color: cores.tinta },
  subtitulo: { fontSize: 17, lineHeight: 25, color: cores.suave, marginTop: 8 },

  rodapeFundo: { backgroundColor: cores.superficie, borderTopWidth: 1, borderTopColor: cores.linha },
  rodape: { padding: 16, gap: 10, width: "100%", maxWidth: 640, alignSelf: "center" },
});
