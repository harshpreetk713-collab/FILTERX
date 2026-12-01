
import os
import sys
import json

# Add main FILTERX folder to Python path
PROJECT_ROOT = os.path.dirname(
    os.path.dirname(os.path.abspath(__file__))
)
sys.path.insert(0, PROJECT_ROOT)

from sentence_transformers import SentenceTransformer
from database import get_connection

MODEL_NAME = "all-MiniLM-L6-v2"


def generate_embeddings():
    print("Loading AI embedding model...")

    model = SentenceTransformer(MODEL_NAME)

    print("Connecting to Supabase...")

    with get_connection() as conn:
        with conn.cursor() as cur:

            cur.execute("""
                SELECT record_id, title, description, metadata
                FROM records
                WHERE is_active = TRUE
            """)

            records = cur.fetchall()

            if not records:
                print("No active records found in database.")
                return

            print(f"Found {len(records)} records.")

            texts = []

            for record in records:
                record_id, title, description, metadata = record

                metadata_text = json.dumps(
                    metadata or {},
                    default=str
                )

                text = (
                    f"{title or ''}. "
                    f"{description or ''}. "
                    f"{metadata_text}"
                )

                texts.append(text)

            print("Generating AI embeddings...")

            vectors = model.encode(
                texts,
                normalize_embeddings=True
            )

            print("Saving embeddings to Supabase...")

            for record, vector in zip(records, vectors):

                record_id = record[0]

                vector_text = (
                    "[" +
                    ",".join(str(float(x)) for x in vector) +
                    "]"
                )

                cur.execute("""
                    INSERT INTO embeddings
                    (record_id, embedding, model_name)
                    VALUES (%s, %s::extensions.vector, %s)

                    ON CONFLICT (record_id)
                    DO UPDATE SET
                        embedding = EXCLUDED.embedding,
                        model_name = EXCLUDED.model_name
                """, (
                    record_id,
                    vector_text,
                    MODEL_NAME
                ))

        conn.commit()

    print("--------------------------------")
    print("SUCCESS!")
    print("All AI embeddings saved.")
    print(f"Total records processed: {len(records)}")
    print("--------------------------------")


if __name__ == "__main__":
    try:
        generate_embeddings()

    except Exception as error:
        print("ERROR:", error)
