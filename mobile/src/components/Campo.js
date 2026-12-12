import { useState } from "react";
import { Pressable, TextInput, View } from "react-native";
import { cores, estilos } from "../styles";
import Texto from "./Texto";

/** Rotulo + conteudo + texto de ajuda ou erro. */
export function Campo({ rotulo, ajuda, erro, children }) {
  return (
    <View style={estilos.campo}>
      {!!rotulo && <Texto style={estilos.rotulo}>{rotulo}</Texto>}
      {children}
      {erro ? <Texto style={estilos.erroCampo}>{erro}</Texto> : !!ajuda && <Texto style={estilos.ajuda}>{ajuda}</Texto>}
    </View>
  );
}

/** TextInput com borda que muda no foco e no erro. */
export function Entrada({ erro, inativo, style, onFocus, onBlur, ...resto }) {
  const [foco, setFoco] = useState(false);
  return (
    <TextInput
      {...resto}
      editable={!inativo}
      placeholderTextColor={cores.desabilitado}
      selectionColor={cores.marinho}
      onFocus={(e) => (setFoco(true), onFocus?.(e))}
      onBlur={(e) => (setFoco(false), onBlur?.(e))}
      style={[
        estilos.entrada,
        foco && estilos.entradaFoco,
        !!erro && estilos.entradaErro,
        inativo && estilos.entradaInativa,
        style,
      ]}
    />
  );
}

/** Lista de sugestoes logo abaixo do campo. Tocar em uma chama onEscolher(item). */
export function Sugestoes({ itens, onEscolher }) {
  if (!itens.length) return null;
  return (
    <View style={estilos.sugestoes}>
      {itens.map((item, i) => (
        <Pressable
          key={item}
          style={({ pressed }) => [
            estilos.sugestao,
            i > 0 && estilos.sugestaoBorda,
            pressed && { backgroundColor: cores.destaque },
          ]}
          onPress={() => onEscolher(item)}
        >
          <Texto>{item}</Texto>
        </Pressable>
      ))}
    </View>
  );
}
