import { ActivityIndicator, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { cores, estilos } from "../styles";
import Texto from "./Texto";

/**
 * Botao grande.
 *  - variante "principal": azul cheio
 *  - variante "secundario": contorno azul
 *  - variante "perigo": so texto vermelho (acoes que descartam algo)
 *  - compacto: mais baixo, para ficar dentro de fichas
 *  - carregando: mostra um indicador e ignora toques (evita toque duplo)
 */
export default function Botao({ texto, onPress, variante = "principal", icone, desabilitado, carregando, compacto, style }) {
  const principal = variante === "principal";
  const perigo = variante === "perigo";
  const cor = principal ? "#fff" : perigo ? cores.vermelho : cores.marinho;
  const inativo = desabilitado || carregando;

  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inativo, busy: !!carregando }}
      style={({ pressed }) => [
        principal ? estilos.botao : perigo ? estilos.botaoPerigo : estilos.botaoSec,
        compacto && { height: 46 },
        desabilitado && !carregando && (principal ? estilos.botaoDesabilitado : { opacity: 0.5 }),
        pressed && estilos.pressionado,
        style,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={cor} />
      ) : (
        !!icone && <Ionicons name={icone} size={compacto ? 18 : 22} color={cor} />
      )}
      <Texto
        style={[
          principal ? estilos.botaoTexto : estilos.botaoSecTexto,
          perigo && { color: cores.vermelho },
          compacto && { fontSize: 15 },
        ]}
      >
        {texto}
      </Texto>
    </Pressable>
  );
}
