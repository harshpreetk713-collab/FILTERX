
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from models.semantic_search import semantic_search

app = FastAPI(title="FilterX AI Search API")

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
    return {"message": "FilterX AI Semantic Search API is running!"}


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.post("/search")
def search(request: SearchRequest):

    results = semantic_search(
        query=request.query,
        website_id=request.website_id,
        limit=request.limit
    )

    return {
        "results": [
            {
                "record_id": row[0],
                "title": row[1],
                "description": row[2],
                "metadata": row[3],
                "similarity": float(row[4]),
                "match_type": "semantic"
            }
            for row in results
        ]
    }
