"""Camada de repositorio: so conversa com o banco. Nenhuma regra de negocio aqui."""
from app.models import Busca


def criar(db, estado, cidade, areas):
    busca = Busca(
        estado=estado,
        cidade=cidade,
        areas=areas,
        progresso={a: 0 for a in areas},
        status="pendente",
    )
    db.add(busca)
    db.commit()
    return busca


def obter(db, busca_id):
    return db.get(Busca, busca_id)


def mudar_status(db, busca, status, erro=None):
    busca.status = status
    busca.erro = erro
    db.commit()


def somar_progresso(db, busca, area):
    # JSON precisa ser reatribuido para o SQLAlchemy salvar
    progresso = dict(busca.progresso)
    progresso[area] += 1
    busca.progresso = progresso
    db.commit()


def marcar_travadas_como_erro(db):
    travadas = db.query(Busca).filter(Busca.status.in_(["pendente", "coletando"])).all()
    for busca in travadas:
        busca.status = "erro"
        busca.erro = "O servidor reiniciou durante a coleta"
    db.commit()
