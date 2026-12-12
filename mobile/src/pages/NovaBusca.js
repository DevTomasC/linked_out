// Montar a busca, em 3 passos: onde -> que tipo de empresa -> quantas.
// Fica sempre montada (so escondida) para nao perder o que foi digitado.
import { useEffect, useRef, useState } from "react";
import { BackHandler, Keyboard, Switch, View } from "react-native";
import { AREAS } from "../data/areas";
import { cidadeOficial, sugerirCidades } from "../services/cidadeService";
import {
  LIMITE_MAXIMO,
  LIMITE_PADRAO,
  MAX_AREAS,
  chaveComparacao,
  descreverLocal,
  filtrarDigitacaoArea,
  filtrarDigitacaoBairro,
  filtrarDigitacaoCidade,
  filtrarSugestoes,
  normalizarLimite,
  validarArea,
  validarBairro,
  validarCidade,
} from "../services/normalizacao";
import { cores, estilos } from "../styles";
import Botao from "../components/Botao";
import { Campo, Entrada, Sugestoes } from "../components/Campo";
import { ChipRemovivel } from "../components/Chip";
import SeletorEstado from "../components/SeletorEstado";
import Texto from "../components/Texto";
import Tela from "../components/Tela";

const TOTAL = 3;
const jaTem = (areas, valor) => areas.some((a) => chaveComparacao(a) === chaveComparacao(valor));

export default function NovaBusca({ onEnviar, ativa, aviso, enviando }) {
  const [passo, setPasso] = useState(1);
  const [estado, setEstado] = useState("");
  const [cidade, setCidade] = useState("");
  const [bairro, setBairro] = useState("");
  const [areas, setAreas] = useState([]);
  const [texto, setTexto] = useState("");
  const [limiteTexto, setLimiteTexto] = useState("");
  const [semLimite, setSemLimite] = useState(false);
  const [erros, setErros] = useState({});
  const [focoCidade, setFocoCidade] = useState(false);
  const [focoArea, setFocoArea] = useState(false);
  const esconder = useRef(null);

  const limpar = (campo) => setErros((e) => ({ ...e, [campo]: undefined }));

  // botao "voltar" do Android volta um passo em vez de fechar o app
  useEffect(() => {
    if (!ativa || passo === 1) return;
    const sub = BackHandler.addEventListener("hardwareBackPress", () => (setPasso((p) => p - 1), true));
    return () => sub.remove();
  }, [ativa, passo]);

  function irPara(n) {
    Keyboard.dismiss();
    setFocoCidade(false);
    setFocoArea(false);
    setPasso(n);
  }

  // as sugestoes somem um instante depois de sair do campo, para o toque nelas valer
  function sairDoCampo(definirFoco) {
    clearTimeout(esconder.current);
    esconder.current = setTimeout(() => definirFoco(false), 150);
  }

  // ---- passo 1: onde
  function escolherEstado(uf) {
    setEstado(uf);
    limpar("estado");
    if (cidade && !cidadeOficial(uf, cidade)) setCidade(""); // a cidade pode nao existir no novo estado
  }

  function escolherCidade(nome) {
    setCidade(nome.toUpperCase());
    limpar("cidade");
    setFocoCidade(false);
    Keyboard.dismiss();
  }

  function formatarCidade() {
    const oficial = estado && cidadeOficial(estado, cidade);
    if (oficial) return setCidade(oficial);
    const r = validarCidade(cidade);
    if (r.ok) setCidade(r.valor);
  }

  function continuarLocal() {
    const novos = {};
    if (!estado) novos.estado = "Escolha o estado para continuar.";
    const c = validarCidade(cidade);
    if (!c.ok) novos.cidade = c.erro;
    const b = validarBairro(bairro);
    if (!b.ok) novos.bairro = b.erro;
    setErros(novos);
    if (Object.keys(novos).length) return;
    setCidade(cidadeOficial(estado, c.valor) ?? c.valor);
    setBairro(b.valor ?? "");
    irPara(2);
  }

  // ---- passo 2: areas
  function incluirArea(valor) {
    if (jaTem(areas, valor)) return setErros((e) => ({ ...e, area: "Essa área já foi adicionada." }));
    if (areas.length >= MAX_AREAS) return setErros((e) => ({ ...e, area: `Máximo de ${MAX_AREAS} áreas por busca.` }));
    setAreas([...areas, valor]);
    setTexto("");
    setErros((e) => ({ ...e, area: undefined, areas: undefined }));
  }

  function adicionarArea() {
    const r = validarArea(texto);
    if (!r.ok) return setErros((e) => ({ ...e, area: r.erro }));
    incluirArea(r.valor);
  }

  function continuarAreas() {
    let todas = areas;
    // o que foi digitado e nao adicionado entra junto, se for valido
    if (texto.trim()) {
      const r = validarArea(texto);
      if (!r.ok) return setErros({ area: r.erro });
      if (!jaTem(areas, r.valor) && areas.length < MAX_AREAS) todas = [...areas, r.valor];
    }
    if (todas.length === 0) return setErros({ areas: "Adicione ao menos um tipo de empresa." });
    setErros({});
    setAreas(todas);
    setTexto("");
    irPara(3);
  }

  // ---- passo 3: quantidade e envio
  const limite = semLimite ? null : normalizarLimite(limiteTexto);

  function buscar() {
    onEnviar({ estado, cidade, bairro: bairro.trim() || null, areas, limite });
  }

  const sugestoesCidade = focoCidade && estado ? sugerirCidades(estado, cidade) : [];
  const sugestoesArea = focoArea ? filtrarSugestoes(AREAS, texto, { mostrarSeVazio: true, excluir: areas }) : [];

  const passoAtual = { atual: passo, total: TOTAL };
  const voltar = passo > 1 ? () => irPara(passo - 1) : undefined;

  if (passo === 1) {
    return (
      <Tela
        passo={passoAtual}
        titulo="Onde você quer procurar?"
        subtitulo="Escolha o estado e depois digite o nome da cidade."
        aviso={aviso}
        rodape={<Botao texto="Continuar" onPress={continuarLocal} />}
      >
        <Campo rotulo="Estado" erro={erros.estado}>
          <SeletorEstado valor={estado} erro={erros.estado} onChange={escolherEstado} />
        </Campo>

        <Campo
          rotulo="Cidade"
          erro={erros.cidade}
          ajuda={estado ? `Ao digitar, mostramos as cidades de ${estado}.` : "Escolha o estado primeiro para ver as cidades."}
        >
          <Entrada
            placeholder={estado ? "Comece a digitar..." : "Ex.: Goiânia"}
            value={cidade}
            erro={erros.cidade}
            onChangeText={(t) => (setCidade(filtrarDigitacaoCidade(t)), limpar("cidade"))}
            onFocus={() => (clearTimeout(esconder.current), setFocoCidade(true))}
            onBlur={() => (formatarCidade(), sairDoCampo(setFocoCidade))}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={60}
          />
          <Sugestoes itens={sugestoesCidade} onEscolher={escolherCidade} />
        </Campo>

        <Campo
          rotulo="Bairro ou setor (opcional)"
          erro={erros.bairro}
          ajuda="Quer só uma região da cidade? Ex.: Setor Bueno. Em branco, busca na cidade toda."
        >
          <Entrada
            placeholder="Ex.: Setor Bueno"
            value={bairro}
            erro={erros.bairro}
            onChangeText={(t) => (setBairro(filtrarDigitacaoBairro(t)), limpar("bairro"))}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={60}
          />
        </Campo>
      </Tela>
    );
  }

  if (passo === 2) {
    return (
      <Tela
        passo={passoAtual}
        onVoltar={voltar}
        titulo="Que tipo de empresa você procura?"
        subtitulo="Toque numa sugestão ou digite a sua. Dá para escolher mais de uma."
        aviso={aviso}
        rodape={<Botao texto="Continuar" onPress={continuarAreas} />}
      >
        <Campo erro={erros.area || erros.areas}>
          <Entrada
            placeholder="Ex.: Tecnologia"
            value={texto}
            erro={erros.area || erros.areas}
            onChangeText={(t) => (setTexto(filtrarDigitacaoArea(t)), limpar("area"))}
            onFocus={() => (clearTimeout(esconder.current), setFocoArea(true))}
            onBlur={() => sairDoCampo(setFocoArea)}
            onSubmitEditing={adicionarArea}
            submitBehavior="submit"
            returnKeyType="done"
            autoCapitalize="characters"
            maxLength={40}
          />
          <Sugestoes itens={sugestoesArea} onEscolher={(nome) => incluirArea(nome.toUpperCase())} />
          {texto.trim().length > 0 && (
            <Botao texto="Adicionar" variante="secundario" onPress={adicionarArea} style={{ marginTop: 12 }} />
          )}
        </Campo>

        {areas.length > 0 && (
          <View style={{ marginTop: 26 }}>
            <Texto style={estilos.rotulo}>Você escolheu</Texto>
            <View style={[estilos.chips, { marginTop: 4 }]}>
              {areas.map((a) => (
                <ChipRemovivel key={a} texto={a} onRemover={() => setAreas(areas.filter((x) => x !== a))} />
              ))}
            </View>
            <Texto style={estilos.ajuda}>Toque numa área para tirar.</Texto>
          </View>
        )}
      </Tela>
    );
  }

  return (
    <Tela
      passo={passoAtual}
      onVoltar={voltar}
      titulo="Quantas empresas por área?"
      subtitulo={`Se deixar em branco, usamos ${LIMITE_PADRAO}.`}
      aviso={aviso}
      rodape={<Botao texto="Buscar empresas" icone="search" onPress={buscar} carregando={enviando} />}
    >
      <Campo erro={null} ajuda={semLimite ? null : `Aceita de 1 a ${LIMITE_MAXIMO}.`}>
        <Entrada
          placeholder={String(LIMITE_PADRAO)}
          value={limiteTexto}
          onChangeText={(t) => setLimiteTexto(t.replace(/\D/g, "").slice(0, 3))}
          keyboardType="number-pad"
          inativo={semLimite}
        />
      </Campo>

      <View style={[estilos.card, { marginTop: 22, marginBottom: 0 }]}>
        <View style={estilos.linhaEntre}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Texto style={estilos.rotulo}>Sem limite</Texto>
            <Texto style={[estilos.ajuda, { marginTop: 0 }]}>
              Pega todas as empresas que o Google Maps mostrar. Demora mais.
            </Texto>
          </View>
          <Switch
            value={semLimite}
            onValueChange={setSemLimite}
            trackColor={{ false: cores.linhaForte, true: cores.marinho }}
            thumbColor="#fff"
          />
        </View>
      </View>

      <View style={[estilos.card, { marginTop: 22, marginBottom: 0 }]}>
        <Texto style={[estilos.rotulo, { marginBottom: 12 }]}>Resumo da busca</Texto>
        <Linha rotulo="Local" valor={descreverLocal({ bairro: bairro.trim(), cidade, estado })} />
        <Linha rotulo="Tipos" valor={areas.join(", ")} />
        <Linha rotulo="Limite" valor={semLimite ? "Sem limite" : `${limite} por área`} ultima />
      </View>
    </Tela>
  );
}

function Linha({ rotulo, valor, ultima }) {
  return (
    <View
      style={{
        flexDirection: "row",
        paddingVertical: 10,
        borderBottomWidth: ultima ? 0 : 1,
        borderBottomColor: cores.linha,
      }}
    >
      <Texto style={{ width: 70, color: cores.suave }}>{rotulo}</Texto>
      <Texto style={{ flex: 1 }}>{valor}</Texto>
    </View>
  );
}
