
import os
import sys

PROJECT_ROOT = os.path.dirname(
    os.path.dirname(os.path.abspath(__file__))
)
sys.path.insert(0, PROJECT_ROOT)

from sentence_transformers import SentenceTransformer
from database import get_connection

MODEL_NAME = "all-MiniLM-L6-v2"

# Load model only once
print("Loading FilterX AI model...")
model = SentenceTransformer(MODEL_NAME)
print("Model loaded successfully!")


def semantic_search(query, website_id, limit=5):

    print("Creating query embedding...")

    embedding = model.encode(
        query,
        normalize_embeddings=True
    )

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


if __name__ == "__main__":

    print("\nFILTERX - Semantic Search")
    print("1. TechStore")
    print("2. CareerConnect")
    print("3. StudyHub")

    website_id = int(input("\nSelect website (1-3): "))
    query = input("Enter your search query: ")

    results = semantic_search(query, website_id)

    print("\n--- SEARCH RESULTS ---")

    if not results:
        print("No matching records found.")

    for result in results:

        record_id, title, description, metadata, similarity = result

        print("\nTitle:", title)
        print("Description:", description)
        print("Metadata:", metadata)
        print("Similarity:", round(float(similarity), 4))
        print("----------------------")
