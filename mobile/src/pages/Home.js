// Controla qual tela aparece (nova busca -> coleta -> resultados) e guarda o estado da busca.
import { useCallback, useEffect, useState } from "react";
import { Alert, BackHandler, View } from "react-native";
import * as buscaService from "../services/buscaService";
import Navegador from "../components/Navegador";
import { estilos } from "../styles";
import Coleta from "./Coleta";
import NovaBusca from "./NovaBusca";
import Resultados from "./Resultados";

export default function Home() {
  const [tela, setTela] = useState("nova"); // "nova" | "coleta" | "resultados"
  const [busca, setBusca] = useState(null);
  const [empresas, setEmpresas] = useState([]);
  const [soWhats, setSoWhats] = useState(false);
  const [soEmail, setSoEmail] = useState(false);
  const [erro, setErro] = useState("");
  const [verNavegador, setVerNavegador] = useState(false);
  const [etapa, setEtapa] = useState("");
  const [enviando, setEnviando] = useState(false); // evita toque duplo em "Buscar"
  const [ocupado, setOcupado] = useState(null); // "pdf" | "agenda" | null

  const carregando = !!busca && (busca.status === "pendente" || busca.status === "coletando");

  // A coleta avisa quando algo muda (nova empresa, nova etapa, fim). Sem timers rodando o tempo todo.
  // Os avisos sao agrupados: no maximo uma atualizacao a cada 400ms.
  useEffect(() => {
    if (!carregando) return;
    let ativo = true;
    let agendado = null;

    const atualizar = async () => {
      agendado = null;
      try {
        const nova = await buscaService.obterBusca(busca.id);
        if (!ativo) return;
        setEtapa(buscaService.etapaAtual());
        setBusca(nova);
      } catch {
        // a busca pode ter sido cancelada (apagada) no meio do caminho: nada a mostrar
      }
    };

    const parar = buscaService.observarColeta(() => {
      if (!agendado) agendado = setTimeout(atualizar, 400);
    });
    atualizar(); // a coleta pode ter avancado antes de nos inscrevermos

    return () => {
      ativo = false;
      parar();
      clearTimeout(agendado);
    };
  }, [carregando, busca?.id]);

  // terminou: vai para os resultados
  useEffect(() => {
    if (tela === "coleta" && busca?.status === "concluido") setTela("resultados");
  }, [tela, busca?.status]);

  // o navegador interno so faz sentido durante a coleta
  useEffect(() => {
    if (!carregando) setVerNavegador(false);
  }, [carregando]);

  // carrega a lista quando concluir ou mudar o filtro
  useEffect(() => {
    if (busca?.status !== "concluido") return;
    buscaService
      .listarEmpresas(busca.id, soWhats, soEmail)
      .then(setEmpresas)
      .catch((e) => setErro(e.message));
  }, [busca?.status, soWhats, soEmail]);

  // buscas que ficaram presas porque o app foi fechado viram "erro"
  useEffect(() => {
    buscaService.recuperarTravadas();
  }, []);

  function voltarParaNova() {
    setErro("");
    setTela("nova");
  }

  // botao "voltar" do Android: volta para o inicio (durante a coleta, nao faz nada)
  useEffect(() => {
    if (tela === "nova") return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (!carregando) voltarParaNova();
      return true;
    });
    return () => sub.remove();
  }, [tela, carregando]);

  async function iniciar(dados) {
    if (enviando) return;
    setEnviando(true);
    setErro("");
    setEmpresas([]);
    setSoWhats(false);
    setSoEmail(false);
    setEtapa("Iniciando...");
    try {
      setBusca(await buscaService.iniciarBusca(dados));
      setTela("coleta");
    } catch (e) {
      setErro(e.message);
    } finally {
      setEnviando(false);
    }
  }

  // pede confirmacao, descarta o que foi achado e volta ao inicio
  function cancelar() {
    Alert.alert("Cancelar a busca?", "O que já foi encontrado será descartado.", [
      { text: "Continuar buscando", style: "cancel" },
      {
        text: "Cancelar busca",
        style: "destructive",
        onPress: async () => {
          await buscaService.cancelarBusca();
          setBusca(null);
          setEmpresas([]);
          setErro("");
          setTela("nova");
        },
      },
    ]);
  }

  async function baixarPdf() {
    setOcupado("pdf");
    try {
      await buscaService.compartilharRelatorio(busca.id);
    } catch (e) {
      setErro(e.message);
    } finally {
      setOcupado(null);
    }
  }

  // estavel (useCallback) para a ficha da empresa nao redesenhar a toa
  const salvarContato = useCallback(async (empresa) => {
    try {
      const criou = await buscaService.salvarContato(empresa);
      Alert.alert(criou ? "Contato salvo" : "Já estava na agenda", empresa.nome);
    } catch (e) {
      Alert.alert("Não foi possível salvar", e.message);
    }
  }, []);

  function salvarTodos() {
    const comTelefone = empresas.filter((e) => e.telefone).length;
    if (comTelefone === 0) return Alert.alert("Nenhuma empresa com telefone na lista.");
    Alert.alert("Salvar na agenda", `Adicionar ${comTelefone} empresas à agenda do celular?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Salvar",
        onPress: async () => {
          setOcupado("agenda");
          try {
            const r = await buscaService.salvarContatos(empresas);
            const falhas = r.falhas ? `, ${r.falhas} com erro` : "";
            Alert.alert("Concluído", `${r.salvos} salvos, ${r.jaExistiam} já existiam, ${r.semTelefone} sem telefone${falhas}.`);
          } catch (e) {
            Alert.alert("Não foi possível salvar", e.message);
          } finally {
            setOcupado(null);
          }
        },
      },
    ]);
  }

  return (
    <View style={estilos.tela}>
      <View style={{ flex: 1, display: tela === "nova" ? "flex" : "none" }}>
        <NovaBusca ativa={tela === "nova"} onEnviar={iniciar} enviando={enviando} aviso={tela === "nova" ? erro : ""} />
      </View>

      {tela === "coleta" && busca && (
        <Coleta
          busca={busca}
          carregando={carregando}
          etapa={etapa}
          aviso={erro}
          onParar={() => buscaService.pararColeta()}
          onCancelar={cancelar}
          onVerNavegador={() => setVerNavegador(true)}
          onVoltar={voltarParaNova}
        />
      )}

      {tela === "resultados" && busca && (
        <Resultados
          busca={busca}
          empresas={empresas}
          soWhats={soWhats}
          setSoWhats={setSoWhats}
          soEmail={soEmail}
          setSoEmail={setSoEmail}
          aviso={erro}
          ocupado={ocupado}
          onVoltar={voltarParaNova}
          onBaixarPdf={baixarPdf}
          onSalvarContato={salvarContato}
          onSalvarTodos={salvarTodos}
        />
      )}

      {/* a WebView so existe durante a coleta: libera memoria e CPU o resto do tempo */}
      {carregando && <Navegador visivel={verNavegador} onFechar={() => setVerNavegador(false)} />}
    </View>
  );
}
