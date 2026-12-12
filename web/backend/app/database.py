import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

caminho = os.getenv("DB_PATH", "linkedout.db")
engine = create_engine(f"sqlite:///{caminho}", connect_args={"check_same_thread": False})
Sessao = sessionmaker(bind=engine, expire_on_commit=False)
Base = declarative_base()


def get_db():
    """Dependencia do FastAPI: abre uma sessao por requisicao e fecha no fim."""
    db = Sessao()
    try:
        yield db
    finally:
        db.close()
