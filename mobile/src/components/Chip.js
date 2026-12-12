import { Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { cores, estilos } from "../styles";
import Texto from "./Texto";

/** Etiqueta removivel (areas escolhidas). */
export function ChipRemovivel({ texto, onRemover }) {
  return (
    <Pressable
      style={estilos.chip}
      onPress={onRemover}
      accessibilityRole="button"
      accessibilityLabel={`Remover ${texto}`}
    >
      <Texto style={estilos.chipTexto}>{texto}</Texto>
      <Ionicons name="close" size={15} color={cores.marinho} />
    </Pressable>
  );
}

/** Botao liga/desliga usado nos filtros. */
export function ChipFiltro({ texto, ativo, onPress }) {
  return (
    <Pressable
      style={[estilos.chip, estilos.chipFiltro, ativo && estilos.chipFiltroOn]}
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: ativo }}
    >
      {ativo && <Ionicons name="checkmark" size={15} color="#fff" />}
      <Texto style={[estilos.chipTexto, estilos.chipFiltroTexto, ativo && estilos.chipFiltroTextoOn]}>{texto}</Texto>
    </Pressable>
  );
}
