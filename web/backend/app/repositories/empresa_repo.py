from app.models import Empresa


def criar(db, **campos):
    empresa = Empresa(**campos)
    db.add(empresa)
    db.commit()
    return empresa


def listar(db, busca_id, so_whatsapp=False, so_email=False):
    consulta = db.query(Empresa).filter(Empresa.busca_id == busca_id)
    if so_whatsapp:
        consulta = consulta.filter(Empresa.whatsapp_valido == True)
    if so_email:
        consulta = consulta.filter(Empresa.email_valido == True)
    return consulta.order_by(Empresa.nome).all()
