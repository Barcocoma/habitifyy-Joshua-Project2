#!/bin/bash
# Script to check if all Docker services are running properly

echo "=== Checking Docker Services ==="
echo ""

echo "1. Checking if containers are running..."
docker ps --filter "name=habitify" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

echo "2. Checking backend API..."
echo "Testing: http://localhost:8000/"
curl -s http://localhost:8000/ || echo "❌ Backend is not responding!"
echo ""
echo ""

echo "3. Testing API endpoint..."
echo "Testing: http://localhost:8000/api/habits"
curl -s -o /dev/null -w "HTTP Status: %{http_code}\n" http://localhost:8000/api/habits
echo ""

echo "4. Checking Docker logs (last 10 lines)..."
echo "--- Backend logs ---"
docker logs --tail 10 habitify_api 2>&1
echo ""
echo "--- Frontend logs ---"
docker logs --tail 10 habitify_frontend 2>&1
echo ""
echo "--- Database logs ---"
docker logs --tail 10 habitify_db 2>&1
echo ""

echo "5. Checking network connectivity..."
docker exec habitify_frontend ping -c 2 api || echo "❌ Frontend cannot reach backend!"
echo ""

echo "=== Done ==="

