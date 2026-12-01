# How to run BookNotes (Windows, macOS, Ubuntu)

There is already a short guide in `README.md`. This file has **step-by-step commands per operating system**.

Replace `yourusername` with your Docker Hub username everywhere.

Before anything else, open `kubernetes/booknotes.yaml` and replace **both** `YOUR_DOCKERHUB_USER` values with your Docker Hub username.

---

## 1. Install tools

### Ubuntu

```bash
# Docker (if not installed)
sudo apt update
sudo apt install -y docker.io curl
sudo usermod -aG docker $USER
# Log out and log back in so docker works without sudo

# kubectl
curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl"
chmod +x kubectl
sudo mv kubectl /usr/local/bin/

# minikube
curl -LO https://storage.googleapis.com/minikube/releases/latest/minikube-linux-amd64
chmod +x minikube-linux-amd64
sudo mv minikube-linux-amd64 /usr/local/bin/minikube
```

### macOS

Install [Homebrew](https://brew.sh/) first if you do not have it.

```bash
brew install docker --cask   # or install Docker Desktop from docker.com
brew install kubectl
brew install minikube
```

Start **Docker Desktop** and wait until it says Docker is running.

### Windows

1. Install [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop/)  
   - Enable the **WSL 2** backend when asked  
   - Start Docker Desktop and wait until it is running  
2. Open **PowerShell** (or Windows Terminal) as a normal user

```powershell
# kubectl
curl.exe -LO "https://dl.k8s.io/release/v1.31.0/bin/windows/amd64/kubectl.exe"
# Move kubectl.exe somewhere on your PATH, e.g. create a folder and add it:
# New-Item -ItemType Directory -Force $env:USERPROFILE\bin
# Move-Item kubectl.exe $env:USERPROFILE\bin\
# Then add $env:USERPROFILE\bin to PATH in Windows Environment Variables

# Or with Chocolatey (if installed):
# choco install kubernetes-cli minikube

# minikube
curl.exe -LO https://github.com/kubernetes/minikube/releases/latest/download/minikube-windows-amd64.exe
Rename-Item minikube-windows-amd64.exe minikube.exe
# Move minikube.exe to the same folder on your PATH
```

Easier option on Windows: install **Chocolatey**, then:

```powershell
choco install docker-desktop kubernetes-cli minikube -y
```

Restart the terminal after installing.

---

## 2. Check that tools work

**Ubuntu / macOS:**

```bash
docker --version
kubectl version --client
minikube version
```

**Windows (PowerShell):**

```powershell
docker version
kubectl version --client
minikube version
```

---

## 3. Start Minikube

**Ubuntu / macOS:**

```bash
minikube start
```

**Windows (PowerShell):**

```powershell
minikube start
```

If this fails on Windows, make sure Docker Desktop is running and that the Kubernetes option inside Docker Desktop is not conflicting (Minikube uses its own cluster).

---

## 4. Build and push Docker images

Go to the project folder (`task_333`).

**Ubuntu / macOS:**

```bash
cd path/to/task_333

docker login

docker build -t yourusername/notes-api:v1 ./Containers/NotesApi
docker build -t yourusername/frontend-api:v1 ./Containers/FrontendApi

docker push yourusername/notes-api:v1
docker push yourusername/frontend-api:v1
```

Or with make (Ubuntu/macOS):

```bash
make build DOCKERHUB_USER=yourusername
make push DOCKERHUB_USER=yourusername
```

**Windows (PowerShell):**

```powershell
cd path\to\task_333

docker login

docker build -t yourusername/notes-api:v1 .\Containers\NotesApi
docker build -t yourusername/frontend-api:v1 .\Containers\FrontendApi

docker push yourusername/notes-api:v1
docker push yourusername/frontend-api:v1
```

(`make` often is not installed on Windows, so use the `docker` commands above.)

---

## 5. Deploy to Kubernetes

**Ubuntu / macOS:**

```bash
kubectl apply -f kubernetes/booknotes.yaml
kubectl get pods
```

**Windows (PowerShell):**

```powershell
kubectl apply -f kubernetes/booknotes.yaml
kubectl get pods
```

Wait until every pod shows `Running` and `READY 1/1` (MongoDB can take a minute the first time).

```bash
kubectl get pods -w
```

Press `Ctrl+C` when all are ready.

---

## 6. Open the app in a browser

### Recommended (works on Ubuntu, macOS, and Windows)

```bash
kubectl port-forward svc/frontend-service 8080:3000
```

Then open: **http://127.0.0.1:8080**

Keep that terminal open while you use the app.

### Alternative with Minikube

```bash
minikube service frontend-service
```

If you see `SVC_UNREACHABLE`, the pods were not ready yet — wait and try again, or use `port-forward` instead.

On some Docker Desktop setups, `http://192.168.49.2:30080` does not open from the host browser. Prefer `port-forward`.

---

## 7. Useful commands (all OS)

```bash
# logs
kubectl logs -l app=frontend-api
kubectl logs -l app=notes-api
kubectl logs -l app=mongodb

# scale
kubectl scale deployment frontend-api --replicas=3
kubectl scale deployment notes-api --replicas=3

# stop / remove the app
kubectl delete -f kubernetes/booknotes.yaml

# stop the cluster
minikube stop
```

---

## Optional: run without Kubernetes (Docker Compose)

Good for a quick local test only. The assignment itself should be shown on Kubernetes.

**Ubuntu / macOS:**

```bash
docker compose up --build
```

**Windows (PowerShell):**

```powershell
docker compose up --build
```

Open **http://localhost:8080**

Stop with `Ctrl+C`, then `docker compose down`.

---

## Common problems

| Problem | What to do |
|---------|------------|
| `docker: permission denied` (Ubuntu) | Log out/in after `usermod -aG docker`, or use `sudo docker ...` |
| Image pull errors | Check Docker Hub username in `booknotes.yaml`, and that you pushed both images |
| `Notes API returned 500` right after deploy | Wait for MongoDB pod to be Ready, then `kubectl rollout restart deployment/notes-api` |
| `minikube service` unreachable | Use `kubectl port-forward svc/frontend-service 8080:3000` |
| `make: command not found` (Windows) | Use the plain `docker build` / `docker push` commands |

---

## Quick checklist

1. Docker running  
2. Docker Hub username set in `kubernetes/booknotes.yaml`  
3. Images built and pushed  
4. `minikube start`  
5. `kubectl apply -f kubernetes/booknotes.yaml`  
6. Pods `Running`  
7. `kubectl port-forward svc/frontend-service 8080:3000`  
8. Browser: http://127.0.0.1:8080  
