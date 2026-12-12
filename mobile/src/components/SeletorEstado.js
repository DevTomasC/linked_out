// Campo "Escolha seu estado": abre uma lista com busca em tela cheia.
import { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { ESTADOS } from "../data/estados";
import { chaveComparacao } from "../services/normalizacao";
import { cores, estilos, fonte } from "../styles";
import { Entrada } from "./Campo";
import Texto from "./Texto";

export default function SeletorEstado({ valor, onChange, erro }) {
  const [aberto, setAberto] = useState(false);
  const [filtro, setFiltro] = useState("");
  const escolhido = ESTADOS.find((e) => e.uf === valor);

  const lista = useMemo(() => {
    const f = chaveComparacao(filtro);
    if (!f) return ESTADOS;
    return ESTADOS.filter((e) => chaveComparacao(e.nome).includes(f) || e.uf.toLowerCase().includes(f));
  }, [filtro]);

  function fechar() {
    setAberto(false);
    setFiltro("");
  }

  function escolher(uf) {
    onChange(uf);
    fechar();
  }

  return (
    <>
      <Pressable
        style={[estilos.entrada, local.seletor, !!erro && estilos.entradaErro]}
        onPress={() => setAberto(true)}
        accessibilityRole="button"
        accessibilityLabel="Escolher estado"
      >
        <Texto style={[local.seletorTexto, !escolhido && { color: cores.desabilitado }]} numberOfLines={1}>
          {escolhido ? `${escolhido.nome} (${escolhido.uf})` : "Escolha seu estado"}
        </Texto>
        <Ionicons name="chevron-down" size={18} color={cores.suave} />
      </Pressable>

      <Modal visible={aberto} animationType="slide" onRequestClose={fechar}>
        <SafeAreaView style={estilos.tela}>
          <View style={local.topo}>
            <View>
              <Texto style={estilos.eyebrow}>Localização</Texto>
              <Texto style={estilos.titulo}>Escolha seu estado</Texto>
            </View>
            <Pressable onPress={fechar} hitSlop={12} accessibilityLabel="Fechar">
              <Ionicons name="close" size={26} color={cores.tinta} />
            </Pressable>
          </View>

          <View style={local.busca}>
            <Entrada placeholder="Buscar estado" value={filtro} onChangeText={setFiltro} autoCorrect={false} />
          </View>

          <FlatList
            data={lista}
            keyExtractor={(e) => e.uf}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={<Texto style={local.vazio}>Nenhum estado encontrado.</Texto>}
            renderItem={({ item }) => {
              const ativo = item.uf === valor;
              return (
                <Pressable style={[local.item, ativo && local.itemAtivo]} onPress={() => escolher(item.uf)}>
                  <Texto style={[local.uf, ativo && { color: cores.marinho }]}>{item.uf}</Texto>
                  <Texto style={[local.nome, ativo && { ...fonte.semi }]}>{item.nome}</Texto>
                  {ativo && <Ionicons name="checkmark" size={20} color={cores.marinho} />}
                </Pressable>
              );
            }}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const local = StyleSheet.create({
  seletor: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  seletorTexto: { flex: 1, fontSize: 16 },
  topo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 20,
    paddingBottom: 14,
  },
  busca: { paddingHorizontal: 20, paddingBottom: 10 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: cores.linha,
    backgroundColor: cores.superficie,
  },
  itemAtivo: { backgroundColor: cores.destaque },
  uf: { width: 32, ...fonte.negrito, fontSize: 15, color: cores.suave },
  nome: { flex: 1, fontSize: 16 },
  vazio: { textAlign: "center", color: cores.suave, padding: 32, ...fonte.italico },
});
