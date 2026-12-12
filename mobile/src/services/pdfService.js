// Gera o PDF do relatorio a partir de HTML (expo-print) e devolve o caminho do arquivo.
import * as Print from "expo-print";

function esc(texto) {
  return String(texto ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function whatsapp(e) {
  if (e.whatsapp_fonte === "link_wa") return "Sim (link)";
  return e.whatsapp_valido ? "Sim" : "Nao";
}

function formatarData(iso) {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export async function gerarPdf(busca, empresas) {
  const linhas = empresas
    .map(
      (e) => `<tr>
        <td>${esc(e.nome)}</td><td>${esc(e.area)}</td><td>${esc(e.telefone)}</td>
        <td>${whatsapp(e)}</td><td>${esc(e.email_valido ? e.email : null)}</td>
        <td>${esc(e.site)}</td><td>${esc(e.trabalhe_conosco_url)}</td>
      </tr>`
    )
    .join("");

  const html = `<html><head><meta charset="utf-8"><style>
    body { font-family: Helvetica, Arial, sans-serif; font-size: 9px; }
    h1 { text-align: center; font-size: 20px; color: #0a66c2; }
    table { width: 100%; border-collapse: collapse; table-layout: fixed; }
    th { background: #0a66c2; color: white; text-align: left; }
    th, td { border: 0.5px solid #ccc; padding: 3px; word-wrap: break-word; }
    thead { display: table-header-group; }
    tr { page-break-inside: avoid; }
  </style></head><body>
    <h1>LinkedOut - Relatorio de empresas</h1>
    <p>Estado: ${esc(busca.estado)} | Cidade: ${esc(busca.cidade)}${busca.bairro ? ` | Bairro/setor: ${esc(busca.bairro)}` : ""}</p>
    <p>Areas: ${esc(busca.areas.join(", "))}</p>
    <p>Data: ${formatarData(busca.criado_em)}</p>
    <table><thead><tr>
      <th>Nome</th><th>Area</th><th>Telefone</th><th>WhatsApp</th><th>E-mail</th><th>Site</th><th>Trabalhe conosco</th>
    </tr></thead><tbody>${linhas}</tbody></table>
  </body></html>`;

  // A4 paisagem, em pontos
  const { uri } = await Print.printToFileAsync({ html, width: 842, height: 595 });
  return uri;
}
