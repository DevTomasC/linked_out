import { abrirBanco } from "../database/database";

function paraEmpresa(linha) {
  return {
    ...linha,
    whatsapp_valido: !!linha.whatsapp_valido,
    email_valido: !!linha.email_valido,
  };
}

export async function criar(c) {
  const db = await abrirBanco();
  await db.runAsync(
    `INSERT INTO empresas (busca_id, nome, area, cidade, estado, site, telefone,
       whatsapp_valido, whatsapp_fonte, email, email_valido, trabalhe_conosco_url, fonte, coletado_em)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'google_maps', ?)`,
    c.busca_id,
    c.nome,
    c.area,
    c.cidade,
    c.estado,
    c.site ?? null,
    c.telefone ?? null,
    c.whatsapp_valido ? 1 : 0,
    c.whatsapp_fonte ?? null,
    c.email ?? null,
    c.email_valido ? 1 : 0,
    c.trabalhe_conosco_url ?? null,
    new Date().toISOString()
  );
}

export async function excluirDaBusca(buscaId) {
  const db = await abrirBanco();
  await db.runAsync("DELETE FROM empresas WHERE busca_id = ?", buscaId);
}

export async function listar(buscaId, soWhatsapp = false, soEmail = false) {
  const db = await abrirBanco();
  let sql = "SELECT * FROM empresas WHERE busca_id = ?";
  if (soWhatsapp) sql += " AND whatsapp_valido = 1";
  if (soEmail) sql += " AND email_valido = 1";
  sql += " ORDER BY nome COLLATE NOCASE";
  const linhas = await db.getAllAsync(sql, buscaId);
  return linhas.map(paraEmpresa);
}
