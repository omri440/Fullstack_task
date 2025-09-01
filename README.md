Fullstack Task – TiDB + TiCDC + Kafka + Consumer
📌 Overview

This project demonstrates a complete pipeline:
- TiDB Cluster (PD, TiKV, TiDB)
- TiCDC streaming DB changes into Kafka
- Kafka as the message broker
- Node.js Consumer that listens to Kafka topic and logs events
- Backend (Express.js + JWT Auth)
- Frontend (HTML/JS form with validation)

The goal: every change in table appdb.users is automatically captured by TiCDC, 
sent to Kafka topic cdc.users, and consumed by a Node.js service that logs events in JSON format.

🚀 How to Run

1. Clone the repository:
   git clone <repo-url>
   cd Fullstack_Task

2. Build & start all services:
   docker-compose up -d --build

3. Verify running containers:
   docker-compose ps
   
You should see all services, including: pd, tikv, tidb, ticdc, ticdc-init, zookeeper, kafka, db-init, backend, frontend, consumer

🔎 Verification Steps
1. Database is ready

Login to TiDB:
docker-compose exec tidb mysql -h 127.0.0.1 -P 4000 -uroot

Check that DB exists:
SHOW DATABASES;
USE appdb;
SHOW TABLES;

2. Changefeed exists

Check TiCDC changefeeds:
docker-compose exec ticdc /cdc cli changefeed list --server=http://ticdc:8300

Expected output includes:
users-to-kafka

3. Kafka topic exists

List Kafka topics:
docker-compose exec kafka kafka-topics --bootstrap-server kafka:9092 --list

Expected:
cdc.users

4. Consumer logs

Follow consumer logs:
docker-compose logs -f consumer

When new rows are inserted into users, you’ll see JSON log messages like:
{"timestamp":"2025-08-28T21:45:12.123Z","level":"INFO","message":"Kafka Event: {"id":2,"email":"test@example.com","password":"secret123","op":"INSERT"}"}

🧪 Test the Pipeline

Insert a new user into TiDB:
docker-compose exec tidb mysql -h 127.0.0.1 -P 4000 -uroot -e "USE appdb; INSERT INTO users (email,password) VALUES ('test@example.com','secret123');"

Check consumer logs again:
docker-compose logs -f consumer

You should see a log entry for this new row.

🌐 Frontend & Backend

- Frontend: http://localhost:3000
- Backend API: http://localhost:8080

Endpoints:
- POST /api/login → login with email/password
- GET /api/profile → protected endpoint (requires JWT in headers)

The login form is in client/public/index.html with validation (email format & min password length).

🛠️ Services Summary

- pd – Placement Driver
- tikv – Storage engine
- tidb – SQL frontend (MySQL protocol on port 4000)
- ticdc – Change Data Capture service
- ticdc-init – Creates changefeed users-to-kafka → Kafka
- zookeeper – Required by Kafka
- kafka – Message broker (port 9092 inside Docker)
- db-init – Creates schema and default admin user with bcrypt-hashed password
- backend – Node.js API (Express.js + JWT auth)
- frontend – Static HTML/JS login form
- consumer – Node.js Kafka consumer with log4js JSON logging

⚠️ Notes

- Docker Compose version attribute is deprecated → removed from file.
- ticdc-init depends on pd, tikv, tidb, ticdc, and kafka, and has a healthcheck to ensure the changefeed is created.
- consumer waits for Kafka health before starting.
- If cdc.users topic is missing, check ticdc-init logs.

✅ End-to-End Flow

1. User data changes in appdb.users → 
2. TiCDC captures the change → 
3. Sends it into Kafka topic cdc.users → 
4. Node.js consumer logs the event in JSON.

