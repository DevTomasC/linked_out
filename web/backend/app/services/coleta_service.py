"""Orquestra a coleta em segundo plano: maps -> site -> validacao -> banco."""
from app.database import Sessao
from app.repositories import busca_repo, empresa_repo
from app.services.maps_service import buscar_no_maps
from app.services.site_service import analisar_site
from app.services.validacao import classificar_whatsapp, email_valido


def coletar(busca_id):
    db = Sessao()  # a tarefa roda fora da requisicao, entao cria a propria sessao
    busca = busca_repo.obter(db, busca_id)
    try:
        busca_repo.mudar_status(db, busca, "coletando")
        vistos = set()  # evita empresa repetida

        for area in busca.areas:
            for e in buscar_no_maps(area, busca.cidade, busca.estado):
                chave = (e["nome"].lower(), e["telefone"])
                if chave in vistos:
                    continue
                vistos.add(chave)

                site = analisar_site(e["site"])
                wa_fonte = classificar_whatsapp(e["telefone"], site["wa"])

                empresa_repo.criar(
                    db,
                    busca_id=busca.id,
                    nome=e["nome"],
                    area=area,
                    cidade=busca.cidade,
                    estado=busca.estado,
                    site=e["site"],
                    telefone=e["telefone"],
                    whatsapp_valido=wa_fonte is not None,
                    whatsapp_fonte=wa_fonte,
                    email=site["email"],
                    email_valido=email_valido(site["email"]),
                    trabalhe_conosco_url=site["trabalhe_conosco"],
                )
                busca_repo.somar_progresso(db, busca, area)

        busca_repo.mudar_status(db, busca, "concluido")

    except Exception as erro:
        db.rollback()
        busca_repo.mudar_status(db, busca, "erro", str(erro)[:300])
    finally:
        db.close()
