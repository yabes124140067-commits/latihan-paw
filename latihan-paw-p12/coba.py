from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database import engine
from app.models import Matkul

with Session(engine) as db:
    if not db.scalar(select(Matkul).where(Matkul.kode == "IF25-22088")):
        db.add(Matkul(kode="IF25-22088", nama="Komputasi Awan", sks=3))
        db.commit()

    stmt = select(Matkul).where(Matkul.sks == 3).order_by(Matkul.nama)
    hasil = db.scalars(stmt).all()
    for m in hasil:
        print(f"{m.kode} - {m.nama} ({m.sks} SKS)")