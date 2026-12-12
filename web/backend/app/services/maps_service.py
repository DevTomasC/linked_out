import time
import random
from urllib.parse import quote_plus

from playwright.sync_api import sync_playwright

LIMITE_POR_AREA = 30


def pausa():
    time.sleep(random.uniform(1, 3))


def pegar(pagina, seletor, atributo):
    elemento = pagina.locator(seletor)
    if elemento.count() == 0:
        return None
    return elemento.first.get_attribute(atributo)


def buscar_no_maps(area, cidade, estado):
    """Devolve uma lista de dicts: nome, telefone, site."""
    consulta = quote_plus(f"{area} em {cidade} {estado}")
    empresas = []

    with sync_playwright() as p:
        navegador = p.chromium.launch(headless=True)  # troque para False para ver o navegador
        try:
            pagina = navegador.new_page(locale="pt-BR")
            pagina.goto(f"https://www.google.com/maps/search/{consulta}?hl=pt-BR")

            # aceita cookies, se aparecer
            if pagina.get_by_role("button", name="Aceitar tudo").count():
                pagina.get_by_role("button", name="Aceitar tudo").first.click()

            if "google.com/sorry" in pagina.url:
                raise Exception("O Google bloqueou o acesso (CAPTCHA). Tente mais tarde.")

            try:
                pagina.wait_for_selector('div[role="feed"]', timeout=15000)
            except Exception:
                return []  # nenhum resultado

            # rola a lista para carregar mais resultados
            for _ in range(10):
                pagina.locator('div[role="feed"]').evaluate("e => e.scrollTo(0, e.scrollHeight)")
                pausa()
                if pagina.get_by_text("Você chegou ao final da lista").count():
                    break

            links = pagina.locator('div[role="feed"] a.hfpxzc').evaluate_all(
                "els => els.map(e => e.href)"
            )

            # abre cada resultado e le os dados
            for link in links[:LIMITE_POR_AREA]:
                pausa()
                try:
                    pagina.goto(link)
                    pagina.wait_for_selector("h1", timeout=10000)
                except Exception:
                    continue

                nome = pagina.locator("h1").first.inner_text().strip()
                telefone = pegar(pagina, 'button[data-item-id^="phone:tel:"]', "data-item-id")
                if telefone:
                    telefone = telefone.replace("phone:tel:", "")
                site = pegar(pagina, 'a[data-item-id="authority"]', "href")

                empresas.append({"nome": nome, "telefone": telefone, "site": site})
        finally:
            navegador.close()

    return empresas
