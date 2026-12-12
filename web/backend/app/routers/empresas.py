from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas import EmpresaOut
from app.services import busca_service

router = APIRouter(prefix="/empresas", tags=["empresas"])


@router.get("", response_model=list[EmpresaOut])
def listar(busca_id: int, whatsapp: bool = False, email: bool = False, db: Session = Depends(get_db)):
    return busca_service.listar_empresas(db, busca_id, whatsapp, email)
