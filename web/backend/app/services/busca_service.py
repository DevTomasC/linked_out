"""Regras de negocio das buscas. Chama repositorios; nao conhece HTTP."""
from app.repositories import busca_repo, empresa_repo
from app.services.pdf_service import gerar_pdf


class BuscaNaoEncontrada(Exception):
    pass


class BuscaNaoConcluida(Exception):
    pass


class AreasVazias(Exception):
    pass


def criar_busca(db, dados):
    areas = [a.strip() for a in dados.areas if a.strip()]
    if not areas:
        raise AreasVazias()
    return busca_repo.criar(db, dados.estado.upper(), dados.cidade.strip(), areas)


def obter_busca(db, busca_id):
    busca = busca_repo.obter(db, busca_id)
    if not busca:
        raise BuscaNaoEncontrada()
    return busca


def listar_empresas(db, busca_id, so_whatsapp, so_email):
    return empresa_repo.listar(db, busca_id, so_whatsapp, so_email)


def gerar_relatorio(db, busca_id):
    busca = obter_busca(db, busca_id)
    if busca.status != "concluido":
        raise BuscaNaoConcluida()
    empresas = empresa_repo.listar(db, busca_id)
    return gerar_pdf(busca, empresas)
