
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from database import get_connection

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
    search_text = f"%{request.query.strip()}%"

    sql = """
        SELECT record_id, title, description, metadata
        FROM records
        WHERE website_id = %s
        AND is_active = TRUE
        AND (
            title ILIKE %s
            OR description ILIKE %s
        )
        LIMIT %s;
    """

    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                sql,
                (
                    request.website_id,
                    search_text,
                    search_text,
                    request.limit
                )
            )
            results = cur.fetchall()

    return {
        "results": [
            {
                "record_id": row[0],
                "title": row[1],
                "description": row[2],
                "metadata": row[3],
                "match_type": "keyword"
            }
            for row in results
        ]
    }
