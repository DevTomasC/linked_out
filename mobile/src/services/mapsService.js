// Le o Google Maps pelo WebView. Mesmos passos do maps_service.py (Playwright).
import { navegador } from "./navegador";

const MAX_ROLAGENS = 40; // trava de seguranca para o modo "sem limite"

const pausa = () => new Promise((r) => setTimeout(r, 1000 + Math.random() * 2000));

const ACEITAR_COOKIES = `(() => {
  const b = Array.from(document.querySelectorAll("button")).find((x) => x.innerText.trim() === "Aceitar tudo");
  if (b) b.click();
  return !!b;
})()`;

const ROLAR_LISTA = `(() => {
  const feed = document.querySelector('div[role="feed"]');
  feed.scrollTo(0, feed.scrollHeight);
  return document.body.innerText.includes("Você chegou ao final da lista");
})()`;

const LER_LINKS = `Array.from(document.querySelectorAll('div[role="feed"] a.hfpxzc')).map((e) => e.href)`;

const LER_EMPRESA = `(() => {
  const um = (s) => document.querySelector(s);
  const h1 = um("h1");
  const tel = um('button[data-item-id^="phone:tel:"]');
  const site = um('a[data-item-id="authority"]');
  return {
    nome: h1 ? h1.innerText.trim() : null,
    telefone: tel ? tel.getAttribute("data-item-id").replace("phone:tel:", "") : null,
    site: site ? site.getAttribute("href") : null,
  };
})()`;

/**
 * Le as empresas de uma area, uma a uma. Cada empresa e entregue em `aoEncontrar`
 * assim que e lida (assim o progresso na tela anda de verdade).
 *  - bairro: bairro/setor opcional dentro da cidade
 *  - limite: maximo de empresas nesta area (null = quantas o Maps devolver)
 *  - aoMudarEtapa(texto): diz o que esta sendo feito agora
 *  - deveParar(): true quando o usuario pediu para parar
 */
export async function buscarNoMaps(area, cidade, estado, { bairro, limite, aoMudarEtapa, deveParar, aoEncontrar }) {
  // com bairro/setor: "tecnologia em Setor Bueno, Goiânia GO"
  const onde = `${bairro ? bairro + ", " : ""}${cidade} ${estado}`;
  const consulta = encodeURIComponent(`${area} em ${onde}`);

  aoMudarEtapa(`Abrindo o Google Maps (${area})...`);
  await navegador.ir(`https://www.google.com/maps/search/${consulta}?hl=pt-BR`);
  await navegador.executar(ACEITAR_COOKIES);

  if ((await navegador.executar("location.href")).includes("google.com/sorry")) {
    throw new Error("O Google bloqueou o acesso (CAPTCHA). Toque em 'Ver o navegador' para resolver, ou tente mais tarde.");
  }

  aoMudarEtapa(`Esperando a lista de "${area}"...`);
  if (!(await navegador.esperar('div[role="feed"]', 15000))) return; // nenhum resultado

  // rola a lista ate acabar, parar de crescer ou chegar no limite
  let links = [];
  let semCrescer = 0;
  for (let i = 0; i < MAX_ROLAGENS && !deveParar(); i++) {
    const fim = await navegador.executar(ROLAR_LISTA);
    await pausa();
    const atuais = await navegador.executar(LER_LINKS);
    semCrescer = atuais.length > links.length ? 0 : semCrescer + 1;
    links = atuais;
    aoMudarEtapa(`Carregando a lista de "${area}": ${links.length} encontradas`);
    if (fim || semCrescer >= 3 || (limite && links.length >= limite)) break;
  }
  if (limite) links = links.slice(0, limite);

  // abre cada resultado e le os dados
  for (let i = 0; i < links.length && !deveParar(); i++) {
    aoMudarEtapa(`"${area}": lendo empresa ${i + 1} de ${links.length}`);
    await pausa();
    try {
      await navegador.ir(links[i]);
      if (!(await navegador.esperar("h1", 10000))) continue;
      const dados = await navegador.executar(LER_EMPRESA);
      if (dados.nome) await aoEncontrar(dados);
    } catch {
      continue;
    }
  }
}
