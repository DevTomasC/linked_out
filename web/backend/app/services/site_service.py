import re
from urllib.parse import urljoin

import requests
from bs4 import BeautifulSoup


def analisar_site(url):
    """Abre o site da empresa e procura e-mail, links de whatsapp e pagina de carreiras."""
    dados = {"email": None, "wa": [], "trabalhe_conosco": None}
    if not url:
        return dados

    try:
        resposta = requests.get(url, timeout=10, headers={"User-Agent": "Mozilla/5.0"})
        html = resposta.text
    except requests.RequestException:
        return dados

    soup = BeautifulSoup(html, "html.parser")

    for link in soup.find_all("a", href=True):
        href = link["href"]
        texto = link.get_text().lower()

        if href.startswith("mailto:") and not dados["email"]:
            dados["email"] = href[7:].split("?")[0]

        if "wa.me/" in href or "api.whatsapp.com" in href:
            for n in re.findall(r"(?:wa\.me/|phone=)\+?(\d+)", href):
                dados["wa"].append(n if n.startswith("55") else "55" + n)

        palavras = ["trabalhe conosco", "trabalhe-conosco", "carreira", "vaga"]
        if not dados["trabalhe_conosco"] and any(p in texto or p in href.lower() for p in palavras):
            dados["trabalhe_conosco"] = urljoin(url, href)

    # se nao achou mailto, procura um e-mail solto no texto da pagina
    if not dados["email"]:
        achados = re.findall(r"[\w.+-]+@[\w-]+\.[\w.-]+", soup.get_text(" "))
        if achados:
            dados["email"] = achados[0]

    return dados
