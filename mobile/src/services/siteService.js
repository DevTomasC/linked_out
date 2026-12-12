// Abre o site da empresa e procura e-mail, links de whatsapp e pagina de carreiras.
// O fetch do celular nao tem CORS, entao le o HTML direto (como o requests do backend).

const PALAVRAS = ["trabalhe conosco", "trabalhe-conosco", "carreira", "vaga"];

function juntarUrl(base, href) {
  try {
    return new URL(href, base).href;
  } catch {
    return href;
  }
}

async function baixarHtml(url) {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), 10000);
  try {
    const resposta = await fetch(url, {
      signal: controle.signal,
      headers: { "User-Agent": "Mozilla/5.0" },
    });
    const tipo = resposta.headers.get("content-type") || "";
    if (tipo && !/html|xml|text/i.test(tipo)) return ""; // PDF, imagem, download...
    return (await resposta.text()).slice(0, 400000); // paginas gigantes pesam sem ajudar
  } finally {
    clearTimeout(timer);
  }
}

function textoSemTags(html) {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ");
}

export async function analisarSite(url) {
  const dados = { email: null, wa: [], trabalhe_conosco: null };
  if (!url) return dados;

  let html;
  try {
    html = await baixarHtml(url);
  } catch {
    return dados;
  }

  const links = html.matchAll(/<a\s[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi);
  for (const [, href, interno] of links) {
    const texto = textoSemTags(interno).toLowerCase();

    if (href.startsWith("mailto:") && !dados.email) {
      dados.email = href.slice(7).split("?")[0];
    }

    if (href.includes("wa.me/") || href.includes("api.whatsapp.com")) {
      for (const [, n] of href.matchAll(/(?:wa\.me\/|phone=)\+?(\d+)/g)) {
        dados.wa.push(n.startsWith("55") ? n : "55" + n);
      }
    }

    if (!dados.trabalhe_conosco && PALAVRAS.some((p) => texto.includes(p) || href.toLowerCase().includes(p))) {
      dados.trabalhe_conosco = juntarUrl(url, href);
    }
  }

  // se nao achou mailto, procura um e-mail solto no texto da pagina
  if (!dados.email) {
    const achado = textoSemTags(html).match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
    if (achado) dados.email = achado[0];
  }

  return dados;
}
