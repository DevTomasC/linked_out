// Salva empresas na agenda de contatos do celular (nome da empresa + telefone).
//
// Usa a API nova do expo-contacts (classe Contact). No SDK 58 as funcoes antigas
// (addContactAsync, getContactsAsync...) importadas de "expo-contacts" LANCAM ERRO de proposito.
import { Linking } from "react-native";
import { Contact, getPermissionsAsync, requestPermissionsAsync } from "expo-contacts";

export class SemPermissao extends Error {}
export class SemTelefone extends Error {}

const soDigitos = (t) => (t || "").replace(/\D/g, "");

// compara so os ultimos 10 digitos: ignora +55, DDD com zero, espacos e tracos
const finais = (t) => soDigitos(t).slice(-10);

async function garantirPermissao() {
  let resposta = await getPermissionsAsync();
  if (!resposta.granted && resposta.canAskAgain) resposta = await requestPermissionsAsync();
  if (resposta.granted) return;

  if (!resposta.canAskAgain) {
    // a pessoa marcou "nao perguntar de novo": so pelas configuracoes do aparelho
    Linking.openSettings();
    throw new SemPermissao("Permita o acesso a Contatos nas configurações do app e tente de novo.");
  }
  throw new SemPermissao("Sem permissão para salvar contatos.");
}

// ja existe um contato com esse nome e esse telefone?
async function jaExiste(empresa) {
  const alvo = finais(empresa.telefone);
  const candidatos = await Contact.getAll({ name: empresa.nome, limit: 20 });
  for (const contato of candidatos) {
    const telefones = await contato.getPhones();
    if (telefones.some((p) => finais(p.number) === alvo)) return true;
  }
  return false;
}

async function salvar(empresa) {
  if (await jaExiste(empresa)) return false;

  const registro = {
    givenName: empresa.nome,
    phones: [{ label: "work", number: empresa.telefone }],
  };
  if (empresa.email_valido) registro.emails = [{ label: "work", address: empresa.email }];
  if (empresa.site) registro.urlAddresses = [{ label: "work", url: empresa.site }];

  await Contact.create(registro);
  return true;
}

/** Salva uma empresa. Devolve true se criou, false se ja existia. */
export async function salvarContato(empresa) {
  if (!empresa.telefone) throw new SemTelefone("Esta empresa não tem telefone.");
  await garantirPermissao();
  return salvar(empresa);
}

/** Salva varias. Devolve { salvos, jaExistiam, semTelefone, falhas }. Uma falha nao derruba as outras. */
export async function salvarContatos(empresas) {
  await garantirPermissao();
  const resumo = { salvos: 0, jaExistiam: 0, semTelefone: 0, falhas: 0 };
  for (const e of empresas) {
    if (!e.telefone) {
      resumo.semTelefone++;
      continue;
    }
    try {
      if (await salvar(e)) resumo.salvos++;
      else resumo.jaExistiam++;
    } catch {
      resumo.falhas++;
    }
  }
  return resumo;
}
