from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, Sessao, engine
from app.repositories import busca_repo
from app.routers import buscas, empresas

Base.metadata.create_all(engine)

# buscas que ficaram presas porque o servidor reiniciou viram "erro"
with Sessao() as db:
    busca_repo.marcar_travadas_como_erro(db)

app = FastAPI(title="LinkedOut")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_methods=["*"], allow_headers=["*"])
app.include_router(buscas.router)
app.include_router(empresas.router)
