from pathlib import Path
from google.cloud import bigquery

PROJECT = "busines-analyzier"
DATASET = "raw_data"
TABLE   = "events_raw"
TABLE_ID = f"{PROJECT}.{DATASET}.{TABLE}"

DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "events.jsonl"

def load_file(path):
    client = bigquery.Client(project=PROJECT)
    cfg = bigquery.LoadJobConfig(
           source_format = bigquery.SourceFormat.NEWLINE_DELIMITED_JSON,
           write_disposition = bigquery.WriteDisposition.WRITE_TRUNCATE,   # rerun-safe, no dupes
           # schema: omit — table already has schema from UI create
       )
    with open(path,"rb") as f:
           job = client.load_table_from_file(f, TABLE_ID, job_config=cfg)
    job.result()
    print("state:", job.state)
    print("loaded:", job.output_rows)
    print("errors:", job.errors)
    q = client.query(f"SELECT COUNT(*) AS n FROM `{TABLE_ID}`")
    print("count in table:", list(q.result())[0]["n"])

if __name__ == "__main__":
    load_file(DATA_PATH)