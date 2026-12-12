// Uma ficha (cartao) por empresa. No celular isso funciona melhor que uma tabela.
import { memo } from "react";
import { Linking, StyleSheet, View } from "react-native";
import { cores, estilos, fonte } from "../styles";
import Botao from "./Botao";
import Texto from "./Texto";

const dominio = (url) => url.replace(/^https?:\/\/(www\.)?/i, "").split(/[/?#]/)[0];
const soNumeros = (tel) => tel.replace(/[^\d+]/g, "");

function Selo({ texto, cor, fundo }) {
  return (
    <View style={[local.selo, { backgroundColor: fundo }]}>
      <Texto style={[local.seloTexto, { color: cor }]}>{texto}</Texto>
    </View>
  );
}

function Dado({ rotulo, texto, onPress }) {
  return (
    <View style={local.dado}>
      <Texto style={local.dadoRotulo}>{rotulo}</Texto>
      {texto ? (
        <Texto style={[local.dadoValor, onPress && local.link]} onPress={onPress} numberOfLines={1}>
          {texto}
        </Texto>
      ) : (
        <Texto style={[local.dadoValor, { color: cores.desabilitado }]}>—</Texto>
      )}
    </View>
  );
}

function Empresa({ e, onSalvarContato }) {
  const abrir = (url) => () => Linking.openURL(url);
  return (
    <View style={[estilos.card, { marginBottom: 14 }]}>
      <Texto style={local.nome}>{e.nome}</Texto>
      <View style={local.subtitulo}>
        <Texto style={local.area}>{e.area}</Texto>
        {e.whatsapp_valido && <Selo texto="WhatsApp" cor={cores.verde} fundo={cores.verdeFundo} />}
      </View>

      <Dado rotulo="Telefone" texto={e.telefone} onPress={e.telefone ? abrir(`tel:${soNumeros(e.telefone)}`) : null} />
      <Dado
        rotulo="E-mail"
        texto={e.email_valido ? e.email : null}
        onPress={e.email_valido ? abrir(`mailto:${e.email}`) : null}
      />
      <Dado rotulo="Site" texto={e.site ? dominio(e.site) : null} onPress={e.site ? abrir(e.site) : null} />
      <Dado
        rotulo="Vagas"
        texto={e.trabalhe_conosco_url ? "Trabalhe conosco" : null}
        onPress={e.trabalhe_conosco_url ? abrir(e.trabalhe_conosco_url) : null}
      />

      {!!e.telefone && (
        <View style={local.acoes}>
          <Botao
            texto="Ligar"
            icone="call-outline"
            variante="secundario"
            compacto
            style={{ flex: 1 }}
            onPress={abrir(`tel:${soNumeros(e.telefone)}`)}
          />
          <Botao
            texto="Salvar contato"
            icone="person-add-outline"
            variante="secundario"
            compacto
            style={{ flex: 1 }}
            onPress={() => onSalvarContato(e)}
          />
        </View>
      )}
    </View>
  );
}

export const FichaEmpresa = memo(Empresa);

export const SemResultados = () => (
  <Texto style={local.vazio}>Nenhuma empresa corresponde aos filtros escolhidos.</Texto>
);

const local = StyleSheet.create({
  nome: { ...fonte.negrito, fontSize: 20, lineHeight: 26 },
  subtitulo: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 10, marginTop: 4, marginBottom: 12 },
  area: { fontSize: 15, color: cores.suave },
  selo: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  seloTexto: { ...fonte.semi, fontSize: 13 },
  dado: { flexDirection: "row", paddingVertical: 5 },
  dadoRotulo: { width: 90, fontSize: 16, color: cores.suave },
  dadoValor: { flex: 1, fontSize: 16 },
  link: { color: cores.marinho, textDecorationLine: "underline" },
  acoes: { flexDirection: "row", gap: 10, marginTop: 14 },
  vazio: { fontSize: 17, lineHeight: 25, color: cores.suave, textAlign: "center", paddingVertical: 40 },
});
