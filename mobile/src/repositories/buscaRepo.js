// Camada de repositorio: so conversa com o banco. Nenhuma regra de negocio aqui.
import { abrirBanco } from "../database/database";

function paraBusca(linha) {
  if (!linha) return null;
  return {
    ...linha,
    areas: JSON.parse(linha.areas),
    progresso: JSON.parse(linha.progresso),
  };
}

export async function criar(estado, cidade, areas, bairro = null) {
  const db = await abrirBanco();
  const progresso = Object.fromEntries(areas.map((a) => [a, 0]));
  const resultado = await db.runAsync(
    "INSERT INTO buscas (estado, cidade, bairro, areas, progresso, status, criado_em) VALUES (?, ?, ?, ?, ?, 'pendente', ?)",
    estado,
    cidade,
    bairro,
    JSON.stringify(areas),
    JSON.stringify(progresso),
    new Date().toISOString()
  );
  return obter(resultado.lastInsertRowId);
}

export async function obter(id) {
  const db = await abrirBanco();
  return paraBusca(await db.getFirstAsync("SELECT * FROM buscas WHERE id = ?", id));
}

export async function mudarStatus(id, status, erro = null) {
  const db = await abrirBanco();
  await db.runAsync("UPDATE buscas SET status = ?, erro = ? WHERE id = ?", status, erro, id);
}

export async function somarProgresso(id, area) {
  const db = await abrirBanco();
  const busca = await obter(id);
  const progresso = { ...busca.progresso, [area]: busca.progresso[area] + 1 };
  await db.runAsync("UPDATE buscas SET progresso = ? WHERE id = ?", JSON.stringify(progresso), id);
}

export async function excluir(id) {
  const db = await abrirBanco();
  await db.runAsync("DELETE FROM buscas WHERE id = ?", id);
}

export async function marcarTravadasComoErro() {
  const db = await abrirBanco();
  await db.runAsync(
    "UPDATE buscas SET status = 'erro', erro = ? WHERE status IN ('pendente', 'coletando')",
    "O app foi fechado durante a coleta"
  );
}
