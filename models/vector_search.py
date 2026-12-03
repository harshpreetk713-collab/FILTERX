
import os
import sys

PROJECT_ROOT = os.path.dirname(
    os.path.dirname(os.path.abspath(__file__))
)
sys.path.insert(0, PROJECT_ROOT)

from database import get_connection


def vector_search(embedding, website_id, limit=5):

    vector_text = "[" + ",".join(
        str(float(value)) for value in embedding
    ) + "]"

    sql = """
        SELECT
            r.record_id,
            r.title,
            r.description,
            r.metadata,
            1 - (e.embedding <=> %s::extensions.vector) AS similarity
        FROM records r
        JOIN embeddings e
            ON r.record_id = e.record_id
        WHERE r.website_id = %s
          AND r.is_active = TRUE
        ORDER BY e.embedding <=> %s::extensions.vector
        LIMIT %s;
    """

    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(
                sql,
                (vector_text, website_id, vector_text, limit)
            )
            results = cur.fetchall()

    return results

