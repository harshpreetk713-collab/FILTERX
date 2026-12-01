from database import get_connection

try:
    conn = get_connection()

    with conn.cursor() as cur:
        cur.execute("SELECT version();")
        result = cur.fetchone()

    print("SUCCESS: Connected to Supabase!")
    print("Database:", result[0])

    conn.close()

except Exception as e:
    print("Connection failed:")
    print(e)