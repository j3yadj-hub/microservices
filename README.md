# BookNotes

Small microservice application for the Cloud Provisioning and Deployment assignment.

**Repository:** https://github.com/j3yadj-hub/microservices  
**Docker Hub:** `j3yadj/frontend-api:v1`, `j3yadj/notes-api:v1`

BookNotes lets you save short notes about books through a web UI. The frontend calls a separate Notes API over REST. Notes are stored in MongoDB.

## What it does

- Open the web page served by **frontend-api**
- Add a note (book title, author, text)
- List and delete notes
- The frontend does **not** talk to the database directly; it calls **notes-api** with HTTP/JSON

## Architecture (short)

| Component | Type | Responsibility |
|-----------|------|----------------|
| frontend-api | Microservice | Web UI + small REST `/api/info`. Calls notes-api over REST. |
| notes-api | Microservice | REST API for notes (`GET/POST/PUT/DELETE /notes`). Talks to MongoDB. |
| mongodb | Database microservice | Stores notes. Uses a PersistentVolumeClaim so data survives restarts. |

Patterns used (course terms):

- **Microservice architecture** – each part has one main job and its own container
- **REST API** – communication between frontend-api and notes-api
- **Service discovery** – Kubernetes Service DNS names (`notes-service`, `mongodb-service`)
- **Horizontal scaling** – frontend-api and notes-api Deployments can scale independently; the database stays at 1 replica
- **Persistent volume** – MongoDB data on a PVC

Pretend scaling: for a toy notes app you do not really need many replicas. Imagine many users writing notes at once; then you would scale `notes-api` and `frontend-api` with `kubectl scale`.

## Project layout

```
Containers/
  NotesApi/       # notes-api microservice
  FrontendApi/    # frontend-api microservice
kubernetes/
  booknotes.yaml  # Deployments, Services, ConfigMap, PVC
docker-compose.yml
makefile
```

## Prerequisites

- Docker
- Docker Hub account
- kubectl
- A Kubernetes cluster (e.g. Minikube)

**Full step-by-step guide for Windows, macOS, and Ubuntu:** see [HOW_TO_RUN.md](HOW_TO_RUN.md).

**Assignment report (description, architecture, benefits/challenges/security):** see [REPORT.md](REPORT.md).

**Exact video script (what to say + which files to open):** see [video_guide.md](video_guide.md).

## 1. Build images

```bash
make build
```

Or manually:

```bash
docker build -t j3yadj/notes-api:v1 ./Containers/NotesApi
docker build -t j3yadj/frontend-api:v1 ./Containers/FrontendApi
```

## 2. Push to Docker Hub

```bash
docker login
make push
```

## 3. Kubernetes images

`kubernetes/booknotes.yaml` already uses `j3yadj/notes-api:v1` and `j3yadj/frontend-api:v1`.

## 4. Deploy

```bash
# start minikube if you use it
minikube start

kubectl apply -f kubernetes/booknotes.yaml
kubectl get pods
kubectl get services
```

## 5. Open in a browser

Minikube:

```bash
minikube service frontend-service
```

Or use NodePort **30080** on the cluster node IP.

## Useful commands

```bash
# logs
kubectl logs -l app=frontend-api
kubectl logs -l app=notes-api
kubectl logs -l app=mongodb

# scale independently
kubectl scale deployment frontend-api --replicas=3
kubectl scale deployment notes-api --replicas=3

# remove everything
kubectl delete -f kubernetes/booknotes.yaml
```

## Optional: Docker Compose (local try-out)

```bash
docker compose up --build
```

Then open http://localhost:8080

This is only for local testing. The assignment deployment is the Kubernetes YAML.

## REST API (notes-api)

| Method | Path | Description |
|--------|------|-------------|
| GET | /notes | List all notes |
| GET | /notes/:id | Get one note |
| POST | /notes | Create note (JSON body: bookTitle, author, noteText) |
| PUT | /notes/:id | Update note |
| DELETE | /notes/:id | Delete note |
| GET | /health | Health check |

frontend-api also exposes `GET /api/info` and `GET /health`.
