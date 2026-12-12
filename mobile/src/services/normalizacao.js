// Limpa e padroniza o que a pessoa digita (area, cidade, limite).
// Sem dependencias de tela: usado pelo formulario (feedback na hora) e pelo buscaService (regra final).

export const LIMITE_PADRAO = 25;
export const LIMITE_MAXIMO = 500;
export const MAX_AREAS = 8;

// letras (com acento), numeros, espaco e alguns sinais comuns em nomes
const FORA_AREA = /[^A-Za-zÀ-ÖØ-öø-ÿ0-9\s'’&.\-]/g;
const FORA_CIDADE = /[^A-Za-zÀ-ÖØ-öø-ÿ\s'’.\-]/g;
const FORA_BAIRRO = /[^A-Za-zÀ-ÖØ-öø-ÿ0-9\s'’.\-]/g;
const BORDAS = /^[\s'’&.\-]+|[\s'’&.\-]+$/g;
const TEM_LETRA = /[A-Za-zÀ-ÖØ-öø-ÿ]/;

// palavras que ficam em minuscula no meio do nome ("Tecnologia da Informacao")
const LIGACAO = new Set(["de", "da", "do", "das", "dos", "e", "em", "a", "o", "para", "com"]);

/** Chave para comparar sem diferenciar maiuscula nem acento. */
export function chaveComparacao(texto) {
  return (texto || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

function espacosSimples(texto) {
  return texto.replace(/\s+/g, " ");
}

/** "  tecnologia   DA informação " -> "Tecnologia da Informação" */
export function capitalizar(texto) {
  return espacosSimples(texto)
    .trim()
    .toLowerCase()
    .split(" ")
    .map((palavra, i) => {
      if (i > 0 && LIGACAO.has(palavra)) return palavra;
      const cap = palavra.charAt(0).toUpperCase() + palavra.slice(1);
      return cap.replace(/([&-])([a-zà-ÿ])/g, (_, sinal, letra) => sinal + letra.toUpperCase()); // P&D, Embu-Guaçu
    })
    .join(" ");
}

/** Remove caracteres invalidos enquanto a pessoa digita (nao mexe nas bordas). */
export function filtrarDigitacaoArea(texto) {
  return espacosSimples((texto || "").replace(FORA_AREA, "")).toUpperCase();
}

export function filtrarDigitacaoCidade(texto) {
  return espacosSimples((texto || "").replace(FORA_CIDADE, "")).toUpperCase();
}

/** Valida e padroniza uma area (sempre em MAIUSCULAS). Devolve { ok, valor } ou { ok: false, erro }. */
export function validarArea(texto) {
  const limpo = filtrarDigitacaoArea(texto).replace(BORDAS, "");
  if (!limpo) return { ok: false, erro: "Digite uma area, por exemplo: Tecnologia." };
  if (!TEM_LETRA.test(limpo)) return { ok: false, erro: "A area precisa ter letras." };
  if (limpo.length < 2) return { ok: false, erro: "A area precisa de ao menos 2 caracteres." };
  if (limpo.length > 40) return { ok: false, erro: "A area pode ter no maximo 40 caracteres." };
  return { ok: true, valor: limpo.toUpperCase() };
}

export function filtrarDigitacaoBairro(texto) {
  return espacosSimples((texto || "").replace(FORA_BAIRRO, "")).toUpperCase();
}

/** Bairro/setor e opcional: vazio e valido e devolve { ok: true, valor: null }. */
export function validarBairro(texto) {
  const limpo = filtrarDigitacaoBairro(texto).replace(BORDAS, "");
  if (!limpo) return { ok: true, valor: null };
  if (!TEM_LETRA.test(limpo) || limpo.length < 2) return { ok: false, erro: "Nome de bairro ou setor inválido." };
  if (limpo.length > 60) return { ok: false, erro: "O bairro pode ter no máximo 60 caracteres." };
  return { ok: true, valor: limpo.toUpperCase() };
}

/** "Setor Bueno, Goiânia - GO" (ou so "Goiânia - GO" sem bairro). */
export function descreverLocal({ bairro, cidade, estado }) {
  return `${bairro ? bairro + ", " : ""}${cidade} - ${estado}`;
}

/** Valida e padroniza a cidade. */
export function validarCidade(texto) {
  const limpo = filtrarDigitacaoCidade(texto).replace(BORDAS, "");
  if (!limpo) return { ok: false, erro: "Informe a cidade." };
  if (!TEM_LETRA.test(limpo) || limpo.length < 2) return { ok: false, erro: "Nome de cidade invalido." };
  if (limpo.length > 60) return { ok: false, erro: "A cidade pode ter no maximo 60 caracteres." };
  return { ok: true, valor: limpo.toUpperCase() };
}

/** Texto digitado -> numero. Vazio ou invalido volta ao padrao; limita entre 1 e 500. */
export function normalizarLimite(texto) {
  const n = parseInt(String(texto ?? "").replace(/\D/g, ""), 10);
  if (!n) return LIMITE_PADRAO;
  return Math.min(Math.max(n, 1), LIMITE_MAXIMO);
}

/** Remove areas repetidas (ignorando maiuscula e acento), mantendo a ordem. */
export function semRepetidas(areas) {
  const vistas = new Set();
  return areas.filter((a) => {
    const chave = chaveComparacao(a);
    if (vistas.has(chave)) return false;
    vistas.add(chave);
    return true;
  });
}

/**
 * Sugestoes para autocompletar. Ignora acento e maiusculas; quem COMECA com o texto vem primeiro.
 * Com texto vazio devolve [] (ou as primeiras da lista, se `mostrarSeVazio`).
 */
export function filtrarSugestoes(lista, texto, { max = 6, mostrarSeVazio = false, excluir = [] } = {}) {
  const fora = new Set(excluir.map(chaveComparacao));
  const candidatas = lista.filter((item) => !fora.has(chaveComparacao(item)));
  const q = chaveComparacao(texto);
  if (!q) return mostrarSeVazio ? candidatas.slice(0, max) : [];

  const comeca = [];
  const contem = [];
  for (const item of candidatas) {
    const chave = chaveComparacao(item);
    if (chave.startsWith(q)) comeca.push(item);
    else if (chave.includes(q)) contem.push(item);
    if (comeca.length >= max) break;
  }
  const resultado = [...comeca, ...contem].slice(0, max);
  // se so sobrou exatamente o que a pessoa ja digitou (mesmo acento e caixa), nao ha o que sugerir
  if (resultado.length === 1 && resultado[0] === texto.trim()) return [];
  return resultado;
}
