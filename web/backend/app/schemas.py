from datetime import datetime
from pydantic import BaseModel, ConfigDict


class NovaBusca(BaseModel):
    estado: str
    cidade: str
    areas: list[str]


class BuscaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    estado: str
    cidade: str
    areas: list[str]
    progresso: dict[str, int]
    status: str
    erro: str | None
    criado_em: datetime


class EmpresaOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    busca_id: int
    nome: str
    area: str
    cidade: str
    estado: str
    site: str | None
    telefone: str | None
    whatsapp_valido: bool
    whatsapp_fonte: str | None
    email: str | None
    email_valido: bool
    trabalhe_conosco_url: str | None
    fonte: str
    coletado_em: datetime
