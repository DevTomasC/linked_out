// Regras de negocio das buscas. Chama repositorios e servicos; nao conhece a tela.
import * as Sharing from "expo-sharing";
import * as buscaRepo from "../repositories/buscaRepo";
import * as empresaRepo from "../repositories/empresaRepo";
import { cidadeOficial } from "./cidadeService";
import { aguardarFim, coletar, etapaAtual, observarColeta, pararColeta } from "./coletaService";
import { normalizarLimite, semRepetidas, validarArea, validarBairro, validarCidade } from "./normalizacao";
import { gerarPdf } from "./pdfService";

export class BuscaNaoEncontrada extends Error {}
export class BuscaNaoConcluida extends Error {}
export class AreasVazias extends Error {}
export class CidadeInvalida extends Error {}
export class BairroInvalido extends Error {}

/** Cria a busca e dispara a coleta em segundo plano (sem esperar terminar). */
export async function iniciarBusca(dados) {
  await aguardarFim(); // nao comeca outra enquanto a anterior ainda esta encerrando
  // a tela ja padroniza o que e digitado, mas a regra final e daqui
  const cidade = validarCidade(dados.cidade);
  if (!cidade.ok) throw new CidadeInvalida(cidade.erro);

  const bairro = validarBairro(dados.bairro);
  if (!bairro.ok) throw new BairroInvalido(bairro.erro);

  const areas = semRepetidas(dados.areas.map(validarArea).filter((r) => r.ok).map((r) => r.valor));
  if (areas.length === 0) throw new AreasVazias("Informe ao menos uma area");

  const limite = dados.limite == null ? null : normalizarLimite(dados.limite); // null = sem limite
  const uf = dados.estado.toUpperCase();
  const nomeCidade = cidadeOficial(uf, cidade.valor) ?? cidade.valor; // "Santa Bárbara d'Oeste", "Embu-Guaçu"...
  const busca = await buscaRepo.criar(uf, nomeCidade, areas, bairro.valor);
  coletar(busca.id, limite); // MVP: roda no proprio app, enquanto ele estiver aberto
  return busca;
}

export async function obterBusca(id) {
  const busca = await buscaRepo.obter(id);
  if (!busca) throw new BuscaNaoEncontrada("Busca nao encontrada");
  return busca;
}

export function listarEmpresas(buscaId, soWhatsapp, soEmail) {
  return empresaRepo.listar(buscaId, soWhatsapp, soEmail);
}

/** Gera o PDF e abre o menu de compartilhar/salvar do celular. */
export async function compartilharRelatorio(buscaId) {
  const busca = await obterBusca(buscaId);
  if (busca.status !== "concluido") throw new BuscaNaoConcluida("A busca ainda nao terminou");

  const empresas = await empresaRepo.listar(buscaId);
  const arquivo = await gerarPdf(busca, empresas);
  await Sharing.shareAsync(arquivo, { mimeType: "application/pdf", UTI: "com.adobe.pdf" });
}

/** Buscas que ficaram presas porque o app foi fechado viram "erro". */
export function recuperarTravadas() {
  return buscaRepo.marcarTravadasComoErro();
}

/** Cancela a busca em andamento, apaga o que foi coletado e espera a coleta encerrar. */
export async function cancelarBusca() {
  pararColeta({ descartar: true });
  await aguardarFim();
}

/** O que a coleta esta fazendo agora (texto para a tela) e aviso de mudancas (sem ficar consultando). */
export { etapaAtual, observarColeta, pararColeta };

/** Salva empresas na agenda de contatos do celular. */
export { salvarContato, salvarContatos } from "./contatoService";
