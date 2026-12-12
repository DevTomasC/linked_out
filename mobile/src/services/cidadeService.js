// Cidades de cada estado (lista do IBGE embutida no app, funciona offline).
import { MUNICIPIOS } from "../data/municipios";
import { chaveComparacao, filtrarSugestoes } from "./normalizacao";

/** Sugestoes de cidade do estado `uf` para o texto digitado. */
export function sugerirCidades(uf, texto) {
  return filtrarSugestoes(MUNICIPIOS[uf] || [], texto);
}

/** Se o texto e uma cidade do estado (ignorando acento/caixa), devolve o nome oficial em MAIUSCULAS. Senao, null. */
export function cidadeOficial(uf, texto) {
  const chave = chaveComparacao(texto);
  const achada = (MUNICIPIOS[uf] || []).find((c) => chaveComparacao(c) === chave);
  return achada ? achada.toUpperCase() : null;
}
