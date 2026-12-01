
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import sys
import os

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, PROJECT_ROOT)

from models.semantic_search import semantic_search

app = FastAPI(title="FilterX API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SearchRequest(BaseModel):
    query: str
    website_id: int
    limit: int = 5

@app.get("/")
def home():
    return {"message": "FilterX API is running!"}

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/search")
def search(request: SearchRequest):
    results = semantic_search(
        request.query,
        request.website_id,
        request.limit
    )

    return {
        "results": [
            {
                "record_id": row[0],
                "title": row[1],
                "description": row[2],
                "metadata": row[3],
                "similarity": float(row[4])
            }
            for row in results
        ]
    }
