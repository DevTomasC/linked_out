// Text com a fonte e a cor padrao do app. Use no lugar do Text do React Native.
import { Text } from "react-native";
import { cores, fonte } from "../styles";

export default function Texto({ style, ...resto }) {
  return <Text {...resto} style={[{ ...fonte.regular, color: cores.tinta, fontSize: 16 }, style]} />;
}
