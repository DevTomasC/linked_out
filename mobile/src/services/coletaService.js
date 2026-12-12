// Orquestra a coleta: maps -> site -> validacao -> banco.
import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";
import * as buscaRepo from "../repositories/buscaRepo";
import * as empresaRepo from "../repositories/empresaRepo";
import { buscarNoMaps } from "./mapsService";
import { analisarSite } from "./siteService";
import { classificarWhatsapp, emailValido } from "./validacao";

const TAG = "coleta";

// estado da coleta em andamento (so existe uma por vez, dentro do app)
let parar = false;
let descartar = false; // true = cancelar: apaga a busca e o que foi achado
let etapa = "";
let atual = null; // Promise da coleta em andamento

// A tela se inscreve aqui em vez de ficar consultando o banco de tempos em tempos
// (menos processamento e menos bateria: so trabalha quando algo muda).
const ouvintes = new Set();
const avisar = () => ouvintes.forEach((f) => f());

export function observarColeta(funcao) {
  ouvintes.add(funcao);
  return () => ouvintes.delete(funcao);
}

function definirEtapa(texto) {
  if (texto === etapa) return;
  etapa = texto;
  avisar();
}

export const etapaAtual = () => etapa;

/** Para a coleta. Com { descartar: true} cancela e apaga o que ja foi coletado. */
export function pararColeta({ descartar: apagar = false } = {}) {
  parar = true;
  descartar = apagar;
  definirEtapa(apagar ? "Cancelando..." : "Parando...");
}

/** Resolve quando a coleta em andamento terminar de verdade (ou na hora, se nao houver). */
export const aguardarFim = () => atual ?? Promise.resolve();

/** limite = maximo de empresas por area (null = sem limite). */
export function coletar(buscaId, limite = null) {
  atual = executar(buscaId, limite).finally(() => {
    atual = null;
    avisar();
  });
  return atual;
}

async function executar(buscaId, limite) {
  const busca = await buscaRepo.obter(buscaId);
  parar = false;
  descartar = false;
  definirEtapa("Iniciando...");
  // o JavaScript pausa quando a tela apaga; mantem acordada enquanto coleta
  await activateKeepAwakeAsync(TAG);
  try {
    await buscaRepo.mudarStatus(buscaId, "coletando");
    avisar();
    const vistos = new Set(); // evita empresa repetida

    for (const area of busca.areas) {
      if (parar) break;

      await buscarNoMaps(area, busca.cidade, busca.estado, {
        bairro: busca.bairro,
        limite,
        deveParar: () => parar,
        aoMudarEtapa: (texto) => {
          if (!parar) definirEtapa(texto);
        },
        aoEncontrar: async (e) => {
          const chave = `${e.nome.toLowerCase()}|${e.telefone}`;
          if (vistos.has(chave)) return;
          vistos.add(chave);

          if (!parar) definirEtapa(`"${area}": analisando o site de ${e.nome}`);
          const site = await analisarSite(e.site);
          const waFonte = classificarWhatsapp(e.telefone, site.wa);

          await empresaRepo.criar({
            busca_id: busca.id,
            nome: e.nome,
            area,
            cidade: busca.cidade,
            estado: busca.estado,
            site: e.site,
            telefone: e.telefone,
            whatsapp_valido: waFonte !== null,
            whatsapp_fonte: waFonte,
            email: site.email,
            email_valido: emailValido(site.email),
            trabalhe_conosco_url: site.trabalhe_conosco,
          });
          await buscaRepo.somarProgresso(buscaId, area);
          avisar();
        },
      });
    }

    if (descartar) await apagar(buscaId);
    else await buscaRepo.mudarStatus(buscaId, "concluido"); // parar antes da hora tambem termina bem
  } catch (erro) {
    if (descartar) await apagar(buscaId);
    else await buscaRepo.mudarStatus(buscaId, "erro", String(erro.message ?? erro).slice(0, 300));
  } finally {
    etapa = "";
    deactivateKeepAwake(TAG);
  }
}

async function apagar(buscaId) {
  await empresaRepo.excluirDaBusca(buscaId);
  await buscaRepo.excluir(buscaId);
}
