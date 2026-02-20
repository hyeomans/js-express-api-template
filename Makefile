include .env
$(eval export $(shell sed -ne 's/ *#.*$$//; /./ s/=.*$$// p' .env))

GREEN  := $(shell tput -Txterm setaf 2)
YELLOW := $(shell tput -Txterm setaf 3)
WHITE  := $(shell tput -Txterm setaf 7)
CYAN   := $(shell tput -Txterm setaf 6)
RESET  := $(shell tput -Txterm sgr0)

GOBIN := $(shell go env GOPATH)/bin
DB_URL = postgres://$(DB_USER):$(DB_PASSWORD)@$(DB_HOST):$(DB_PORT)/$(DB_NAME)?sslmode=disable
PGBOSS_SCHEMA ?= pgboss
PGBOSS_DASHBOARD_PORT ?= 3000
GOCACHE ?= /tmp/go-build


.PHONY: dev build run test clean fmt lint deps run-deps stop-deps help db-up db-down db-force db-version db-status db-reset db-create-migration pgboss-dashboard

## Development
run-deps: ## Standup docker containers
	docker compose -f misc/docker-compose.yml up -d

stop-deps: ## Stop docker containers
	docker compose -f misc/docker-compose.yml down

pgboss-dashboard: ## Run pg-boss dashboard locally (http://localhost:$(PGBOSS_DASHBOARD_PORT))
	@echo "Starting pg-boss dashboard on port $(PGBOSS_DASHBOARD_PORT)"
	@NODE_ENV=production DATABASE_URL="$(DB_URL)" PGBOSS_SCHEMA="$(PGBOSS_SCHEMA)" PORT="$(PGBOSS_DASHBOARD_PORT)" npx --yes --package=@pg-boss/dashboard pg-boss-dashboard

## Help
help: ## Show this help.
	@echo ''
	@echo 'Usage:'
	@echo '  ${YELLOW}make${RESET} ${GREEN}<target>${RESET}'
	@echo ''
	@echo 'Targets:'
	@awk 'BEGIN {FS = ":.*?## "} { \
		if (/^[a-zA-Z_-]+:.*?##.*$$/) {printf "    ${YELLOW}%-20s${GREEN}%s${RESET}\n", $$1, $$2} \
		else if (/^## .*$$/) {printf "  ${CYAN}%s${RESET}\n", substr($$1,4)} \
		}' $(MAKEFILE_LIST)
