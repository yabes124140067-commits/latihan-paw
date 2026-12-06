from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    db.add(Matkul(kode="IF25-22089", nama="Keamanan Informasi", sks=3))
    # db.commit() dihapus

    stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    hasil = db.scalars(stmt).all()
    for m in hasil:
        print(f"{m.kode} - {m.nama} ({m.sks} SKS)")