from typing import Annotated

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DB = Annotated[Session, Depends(get_db)]


class MatkulIn(BaseModel):
    kode: str = Field(pattern=r"^IF\d{2}-\d{5}$")
    nama: str = Field(min_length=3)
    sks: int = Field(ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(MatkulIn):
    id: int
    model_config = ConfigDict(from_attributes=True)


@app.get("/")
def beranda():
    return {"pesan": "API KRS berjalan"}


@app.get("/matkul", response_model=list[MatkulOut])
def daftar(db: DB, sks: int | None = None, batas: int = 12):
    stmt = select(Matkul)
    if sks is not None:
        stmt = stmt.where(Matkul.sks == sks)
    stmt = stmt.order_by(Matkul.id).limit(batas)
    return db.scalars(stmt).all()


@app.post("/matkul", response_model=MatkulOut, status_code=201)
def tambah(m: MatkulIn, db: DB):
    sudah_ada = db.scalar(select(Matkul).where(Matkul.kode == m.kode))
    if sudah_ada:
        raise HTTPException(status_code=409, detail="Kode mata kuliah sudah ada")

    baru = Matkul(**m.model_dump())
    db.add(baru)
    db.commit()
    db.refresh(baru)
    return baru