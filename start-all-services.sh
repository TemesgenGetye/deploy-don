#!/bin/sh
set -e

echo "Starting messaging-service..."
node microservices/messaging-service/dist/index.js &
MESSAGING_PID=$!

echo "Starting request-service..."
node microservices/request-service/dist/index.js &
REQUEST_PID=$!

echo "All services started. Waiting for any to exit..."
wait -n
EXIT_CODE=$?

echo "A service exited with code $EXIT_CODE, stopping all services..."
kill $MESSAGING_PID $REQUEST_PID 2>/dev/null || true

exit $EXIT_CODE

