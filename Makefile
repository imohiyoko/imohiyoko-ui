# 手元でも CI でも、make check だけで全部を確かめる。
.PHONY: check install storybook

node_modules: package-lock.json
	npm ci
	@touch node_modules

install: node_modules

# lint → 型 → 配色の検査 → ビルド → 見本のビルド → アクセシビリティとキーボードの e2e
check: node_modules
	npm run check

storybook: node_modules
	npm run storybook
