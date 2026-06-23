#!/usr/bin/env bash
set -e

echo "Waiting for database at ${POSTGRES_HOST}:${POSTGRES_PORT}..."
until python -c "import socket, os, sys; s=socket.socket(); s.settimeout(2); \
    sys.exit(0) if s.connect_ex((os.getenv('POSTGRES_HOST','db'), int(os.getenv('POSTGRES_PORT','5432'))))==0 else sys.exit(1)" 2>/dev/null; do
    echo "Database not ready yet, retrying in 2s..."
    sleep 2
done

echo "Running database migrations..."
alembic upgrade head

echo "Seeding initial data..."
python -m app.db.seed

echo "Starting API server..."
exec uvicorn app.main:app --host 0.0.0.0 --port 8000
