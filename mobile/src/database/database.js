// Banco SQLite local do aparelho (expo-sqlite). Cria as tabelas e migra bancos antigos.
import * as SQLite from "expo-sqlite";

let promessa = null;

export function abrirBanco() {
  if (!promessa) {
    promessa = (async () => {
      const db = await SQLite.openDatabaseAsync("linkedout.db");
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS buscas (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          estado TEXT,
          cidade TEXT,
          bairro TEXT,       -- opcional: bairro ou setor dentro da cidade
          areas TEXT,        -- JSON: ["tecnologia", "saude"]
          progresso TEXT,    -- JSON: {"tecnologia": 12, "saude": 0}
          status TEXT DEFAULT 'pendente',  -- pendente, coletando, concluido, erro
          erro TEXT,
          criado_em TEXT
        );
        CREATE TABLE IF NOT EXISTS empresas (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          busca_id INTEGER,
          nome TEXT,
          area TEXT,
          cidade TEXT,
          estado TEXT,
          site TEXT,
          telefone TEXT,
          whatsapp_valido INTEGER DEFAULT 0,
          whatsapp_fonte TEXT,   -- "celular" ou "link_wa"
          email TEXT,
          email_valido INTEGER DEFAULT 0,
          trabalhe_conosco_url TEXT,
          fonte TEXT DEFAULT 'google_maps',
          coletado_em TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_empresas_busca ON empresas (busca_id);
      `);
      // quem ja tinha o app tem a tabela sem a coluna "bairro": adiciona sem perder os dados
      const colunas = await db.getAllAsync("PRAGMA table_info(buscas)");
      if (!colunas.some((c) => c.name === "bairro")) {
        await db.execAsync("ALTER TABLE buscas ADD COLUMN bairro TEXT");
      }
      return db;
    })();
  }
  return promessa;
}
