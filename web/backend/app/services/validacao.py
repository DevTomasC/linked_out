import re


def celular(telefone):
    """Devolve '55DDD9XXXXXXXX' se for celular brasileiro, senao None."""
    numero = re.sub(r"\D", "", telefone or "")
    if numero.startswith("55") and len(numero) > 11:
        numero = numero[2:]
    if len(numero) == 11 and numero[2] == "9":
        return "55" + numero
    return None


def email_valido(email):
    return bool(re.match(r"^[\w.+-]+@[\w-]+\.[\w.-]+$", email or ""))


def classificar_whatsapp(telefone, numeros_do_site):
    """Devolve 'link_wa', 'celular' ou None. Link wa.me tem prioridade; fixo nao conta."""
    cel = celular(telefone)
    if cel and cel in numeros_do_site:
        return "link_wa"
    if cel:
        return "celular"
    if numeros_do_site:
        return "link_wa"
    return None
