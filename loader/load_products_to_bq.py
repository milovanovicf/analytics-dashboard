from pathlib import Path
from google.cloud import bigquery

PROJECT = "busines-analyzier"
TABLE_ID = f"{PROJECT}.raw_data.products_raw"

DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "products.jsonl"


def load_products():
    client = bigquery.Client(project=PROJECT)
    cfg = bigquery.LoadJobConfig(
        source_format=bigquery.SourceFormat.NEWLINE_DELIMITED_JSON,
        write_disposition=bigquery.WriteDisposition.WRITE_TRUNCATE,
        autodetect=True,  # infer schema, ok for tiny clean dim
    )
    with open(DATA_PATH, "rb") as f:
        job = client.load_table_from_file(f, TABLE_ID, job_config=cfg)
    job.result()
    print("loaded:", job.output_rows)


if __name__ == "__main__":
    load_products()
