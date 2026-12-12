// Tokens e estilos compartilhados. Visual: fundo cinza claro, azul #0a66c2,
// cartoes brancos de cantos arredondados, fonte do sistema.
import { StyleSheet } from "react-native";

export const cores = {
  marinho: "#0a66c2", // cor principal (azul)
  papel: "#f3f2ef",
  superficie: "#ffffff",
  tinta: "#222222",
  suave: "#666666",
  linha: "#eeeeee",
  linhaForte: "#cccccc",
  destaque: "#e8f3ff",
  destaqueBorda: "#e8f3ff",
  verde: "#1a7f37",
  verdeFundo: "#e6f4ea",
  vermelho: "#c62828",
  vermelhoFundo: "#fdeaea",
  ambar: "#8a5a00",
  ambarFundo: "#fbf3e2",
  desabilitado: "#9bb8d3",
};

// Pesos de fonte (fonte do sistema). Usados com spread: { ...fonte.semi }
export const fonte = {
  regular: {},
  italico: { fontStyle: "italic" },
  semi: { fontWeight: "600" },
  negrito: { fontWeight: "700" },
};

export const estilos = StyleSheet.create({
  // ---- estrutura
  tela: { flex: 1, backgroundColor: cores.papel },
  conteudo: { padding: 16, paddingBottom: 56 },

  // ---- cabecalho
  cabecalhoFundo: { backgroundColor: cores.papel },
  cabecalho: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 0 },
  marca: { ...fonte.negrito, fontSize: 24, color: cores.marinho },
  marcaSub: { fontSize: 14, color: cores.suave, marginTop: 2 },

  // ---- cartoes e titulos
  card: {
    backgroundColor: cores.superficie,
    padding: 20,
    marginBottom: 16,
    borderRadius: 12,
  },
  eyebrow: { fontSize: 13, color: cores.suave },
  titulo: { ...fonte.negrito, fontSize: 20, color: cores.tinta, marginTop: 2 },
  divisor: { height: 1, backgroundColor: cores.linha, marginVertical: 16 },

  // ---- formulario
  campo: { marginTop: 22 },
  rotulo: { ...fonte.semi, fontSize: 17, color: cores.tinta, marginBottom: 8 },
  ajuda: { fontSize: 14.5, color: cores.suave, marginTop: 8, lineHeight: 20 },
  erroCampo: { fontSize: 14.5, color: cores.vermelho, marginTop: 8, lineHeight: 20 },
  entrada: {
    height: 54,
    borderWidth: 1,
    borderColor: cores.linhaForte,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 17,
    color: cores.tinta,
    backgroundColor: cores.superficie,
  },
  entradaFoco: { borderColor: cores.marinho },
  entradaErro: { borderColor: cores.vermelho },
  entradaInativa: { backgroundColor: cores.papel, color: cores.suave },
  linha: { flexDirection: "row", alignItems: "center", gap: 10 },
  linhaEntre: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },

  // ---- sugestoes (autocomplete)
  sugestoes: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: cores.linhaForte,
    borderRadius: 10,
    backgroundColor: cores.superficie,
    overflow: "hidden",
  },
  sugestao: { paddingVertical: 15, paddingHorizontal: 14 },
  sugestaoBorda: { borderTopWidth: 1, borderTopColor: cores.linha },

  // ---- botoes
  botao: {
    height: 58,
    backgroundColor: cores.marinho,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
  },
  botaoTexto: { ...fonte.negrito, fontSize: 18, color: "#fff" },
  botaoDesabilitado: { backgroundColor: cores.desabilitado },
  botaoSec: {
    height: 54,
    borderWidth: 1.5,
    borderColor: cores.marinho,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 14,
    backgroundColor: cores.superficie,
  },
  botaoSecTexto: { ...fonte.semi, fontSize: 17, color: cores.marinho },
  botaoPerigo: {
    height: 50,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 8,
  },
  pressionado: { opacity: 0.8 },

  // ---- chips
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 14 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: cores.destaque,
  },
  chipTexto: { fontSize: 16, color: cores.marinho },
  chipFiltro: { backgroundColor: cores.destaque },
  chipFiltroOn: { backgroundColor: cores.marinho },
  chipFiltroTexto: { color: cores.marinho },
  chipFiltroTextoOn: { color: "#fff" },

  // ---- avisos
  aviso: { backgroundColor: cores.vermelhoFundo, padding: 14, marginBottom: 16, borderRadius: 10 },
  avisoTexto: { fontSize: 15.5, color: cores.vermelho, lineHeight: 22 },
});
