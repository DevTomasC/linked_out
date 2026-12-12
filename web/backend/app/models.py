from datetime import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, JSON

from app.database import Base


class Busca(Base):
    __tablename__ = "buscas"
    id = Column(Integer, primary_key=True)
    estado = Column(String)
    cidade = Column(String)
    areas = Column(JSON)        # ["tecnologia", "saude"]
    progresso = Column(JSON)    # {"tecnologia": 12, "saude": 0}
    status = Column(String, default="pendente")  # pendente, coletando, concluido, erro
    erro = Column(String)
    criado_em = Column(DateTime, default=datetime.now)


class Empresa(Base):
    __tablename__ = "empresas"
    id = Column(Integer, primary_key=True)
    busca_id = Column(Integer, index=True)
    nome = Column(String)
    area = Column(String)
    cidade = Column(String)
    estado = Column(String)
    site = Column(String)
    telefone = Column(String)
    whatsapp_valido = Column(Boolean, default=False)
    whatsapp_fonte = Column(String)   # "celular" ou "link_wa"
    email = Column(String)
    email_valido = Column(Boolean, default=False)
    trabalhe_conosco_url = Column(String)
    fonte = Column(String, default="google_maps")
    coletado_em = Column(DateTime, default=datetime.now)
