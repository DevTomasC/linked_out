// Camada de servico: unico lugar que conhece as URLs da API.

export async function criarBusca(dados) {
  const resposta = await fetch("/buscas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  if (!resposta.ok) throw new Error("Erro ao criar a busca.");
  return resposta.json();
}

export async function obterBusca(id) {
  const resposta = await fetch(`/buscas/${id}`);
  return resposta.json();
}

export async function listarEmpresas(id, soWhats, soEmail) {
  let url = `/empresas?busca_id=${id}`;
  if (soWhats) url += "&whatsapp=true";
  if (soEmail) url += "&email=true";
  const resposta = await fetch(url);
  return resposta.json();
}

export function urlPdf(id) {
  return `/buscas/${id}/relatorio.pdf`;
}
