from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.schemas.order import DashboardStats
import app.crud as crud

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/stats", response_model=DashboardStats, summary="Get dashboard summary statistics")
def get_stats(db: Session = Depends(get_db)):
    return crud.get_dashboard_stats(db)
