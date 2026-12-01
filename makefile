# Replace with your Docker Hub username before pushing
DOCKERHUB_USER ?= YOUR_DOCKERHUB_USER

.PHONY: build push deploy undeploy

build:
	docker build -t $(DOCKERHUB_USER)/notes-api:v1 ./Containers/NotesApi
	docker build -t $(DOCKERHUB_USER)/frontend-api:v1 ./Containers/FrontendApi

push:
	docker push $(DOCKERHUB_USER)/notes-api:v1
	docker push $(DOCKERHUB_USER)/frontend-api:v1

# After editing kubernetes/booknotes.yaml to use your Docker Hub username:
deploy:
	kubectl apply -f kubernetes/booknotes.yaml

undeploy:
	kubectl delete -f kubernetes/booknotes.yaml
