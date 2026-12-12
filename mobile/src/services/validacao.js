export function celular(telefone) {
  // Devolve '55DDD9XXXXXXXX' se for celular brasileiro, senao null.
  let numero = (telefone || "").replace(/\D/g, "");
  if (numero.startsWith("55") && numero.length > 11) numero = numero.slice(2);
  if (numero.length === 11 && numero[2] === "9") return "55" + numero;
  return null;
}

export function emailValido(email) {
  return /^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(email || "");
}

export function classificarWhatsapp(telefone, numerosDoSite) {
  // Devolve 'link_wa', 'celular' ou null. Link wa.me tem prioridade; fixo nao conta.
  const cel = celular(telefone);
  if (cel && numerosDoSite.includes(cel)) return "link_wa";
  if (cel) return "celular";
  if (numerosDoSite.length) return "link_wa";
  return null;
}
