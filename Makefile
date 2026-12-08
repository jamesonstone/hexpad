.DEFAULT_GOAL := help
CODE_INSIDERS ?= code-insiders
INSIDERS_APP_CLI := /Applications/Visual Studio Code - Insiders.app/Contents/Resources/app/bin/code

.PHONY: help build run standalone

help:
	@printf '%s\n' 'make run         Build and open the VS Code Insiders Extension Development Host' \
	  'make build       Install locked dependencies and build the extension' \
	  'make standalone  Install dependencies and open the standalone macOS app'

node_modules/.hexpad-installed: package.json package-lock.json
	npm ci
	@touch "$@"

standalone/node_modules/.hexpad-installed: standalone/package.json standalone/package-lock.json
	npm --prefix standalone ci
	@touch "$@"

standalone: standalone/node_modules/.hexpad-installed
	npm --prefix standalone start

build: node_modules/.hexpad-installed
	npm run build

run: build
	@cli="$(CODE_INSIDERS)"; \
	  if [ "$$cli" = code-insiders ] && ! command -v "$$cli" >/dev/null 2>&1; then \
	    cli="$(INSIDERS_APP_CLI)"; \
	  fi; \
	  if ! command -v "$$cli" >/dev/null 2>&1; then \
	    printf '%s\n' 'Install VS Code Insiders and its code-insiders command, or set CODE_INSIDERS to its CLI path.' >&2; \
	    exit 1; \
	  fi; \
	  "$$cli" --new-window --extensionDevelopmentPath="$(CURDIR)"
