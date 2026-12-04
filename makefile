DOCKERHUB_USER ?= j3yadj

.PHONY: build push deploy undeploy

build:
	docker build -t $(DOCKERHUB_USER)/notes-api:v1 ./Containers/NotesApi
	docker build -t $(DOCKERHUB_USER)/frontend-api:v1 ./Containers/FrontendApi

push:
	docker push $(DOCKERHUB_USER)/notes-api:v1
	docker push $(DOCKERHUB_USER)/frontend-api:v1

deploy:
	kubectl apply -f kubernetes/booknotes.yaml

undeploy:
	kubectl delete -f kubernetes/booknotes.yaml
