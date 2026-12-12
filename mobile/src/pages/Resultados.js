import { View } from "react-native";
import { descreverLocal } from "../services/normalizacao";
import { estilos } from "../styles";
import Botao from "../components/Botao";
import { ChipFiltro } from "../components/Chip";
import { FichaEmpresa, SemResultados } from "../components/ListaEmpresas";
import Tela from "../components/Tela";

const chaveEmpresa = (e) => String(e.id);

export default function Resultados({
  busca,
  empresas,
  soWhats,
  setSoWhats,
  soEmail,
  setSoEmail,
  aviso,
  ocupado, // "pdf" | "agenda" | null: a acao em andamento
  onVoltar,
  onBaixarPdf,
  onSalvarContato,
  onSalvarTodos,
}) {
  const filtrando = soWhats || soEmail;
  const renderItem = ({ item }) => <FichaEmpresa e={item} onSalvarContato={onSalvarContato} />;

  return (
    <Tela
      onVoltar={onVoltar}
      rotuloVoltar="Início"
      titulo={`${empresas.length} ${empresas.length === 1 ? "empresa" : "empresas"}${filtrando ? " nos filtros" : ""}`}
      subtitulo={`${descreverLocal(busca)} · ${busca.areas.join(", ")}`}
      aviso={aviso}
      lista={{ dados: empresas, renderItem, keyExtractor: chaveEmpresa, vazio: <SemResultados /> }}
      rodape={
        <>
          <View style={estilos.linha}>
            <Botao
              texto="PDF"
              icone="document-text-outline"
              variante="secundario"
              style={{ flex: 1 }}
              onPress={onBaixarPdf}
              carregando={ocupado === "pdf"}
              desabilitado={!!ocupado}
            />
            <Botao
              texto="Agenda"
              icone="people-outline"
              variante="secundario"
              style={{ flex: 1 }}
              onPress={onSalvarTodos}
              carregando={ocupado === "agenda"}
              desabilitado={!!ocupado}
            />
          </View>
          <Botao texto="Voltar ao início" onPress={onVoltar} />
        </>
      }
    >
      <View style={[estilos.chips, { marginBottom: 20 }]}>
        <ChipFiltro texto="Só com WhatsApp" ativo={soWhats} onPress={() => setSoWhats(!soWhats)} />
        <ChipFiltro texto="Só com e-mail" ativo={soEmail} onPress={() => setSoEmail(!soEmail)} />
      </View>
    </Tela>
  );
}
