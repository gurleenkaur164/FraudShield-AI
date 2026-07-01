"""
FastAPI main application — AI Fraud Detection Simulator.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.connection import engine, Base
from app.routes import predict, history, analytics
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title='AI Fraud Detection Simulator',
    description='Real-time fraud detection API with ML and rule engine',
    version='1.0.0',
)

# CORS configuration
origins = os.getenv('CORS_ORIGINS', 'http://localhost:5173').split(',')

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)


@app.on_event('startup')
def startup() -> None:
    """Create database tables on startup."""
    Base.metadata.create_all(bind=engine)


# Register routers
app.include_router(predict.router, prefix='/api', tags=['Prediction'])
app.include_router(history.router, prefix='/api', tags=['History'])
app.include_router(analytics.router, prefix='/api', tags=['Analytics'])


@app.get('/')
def root() -> dict:
    """Health check / welcome endpoint."""
    return {
        'message': 'AI Fraud Detection Simulator API',
        'version': '1.0.0',
    }
