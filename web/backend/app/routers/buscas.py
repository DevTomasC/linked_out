"""Camada HTTP: recebe a requisicao, chama o servico e traduz erros para status HTTP."""
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Response
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import BuscaOut, NovaBusca
from app.services import busca_service
from app.services.busca_service import AreasVazias, BuscaNaoConcluida, BuscaNaoEncontrada
from app.services.coleta_service import coletar

router = APIRouter(prefix="/buscas", tags=["buscas"])


@router.post("", response_model=BuscaOut, status_code=202)
def criar(dados: NovaBusca, tarefas: BackgroundTasks, db: Session = Depends(get_db)):
    try:
        busca = busca_service.criar_busca(db, dados)
    except AreasVazias:
        raise HTTPException(400, "Informe ao menos uma area")
    tarefas.add_task(coletar, busca.id)  # MVP; depois: fila (RQ/Celery)
    return busca


@router.get("/{busca_id}", response_model=BuscaOut)
def ver(busca_id: int, db: Session = Depends(get_db)):
    try:
        return busca_service.obter_busca(db, busca_id)
    except BuscaNaoEncontrada:
        raise HTTPException(404, "Busca nao encontrada")


@router.get("/{busca_id}/relatorio.pdf")
def relatorio(busca_id: int, db: Session = Depends(get_db)):
    try:
        pdf = busca_service.gerar_relatorio(db, busca_id)
    except BuscaNaoEncontrada:
        raise HTTPException(404, "Busca nao encontrada")
    except BuscaNaoConcluida:
        raise HTTPException(409, "A busca ainda nao terminou")
    return Response(pdf, media_type="application/pdf")
