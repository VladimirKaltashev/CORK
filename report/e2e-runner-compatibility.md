# Совместимость runner для e2e CORK

В [прогоне CI для d787660](https://github.com/VladimirKaltashev/CORK/actions/runs/46298454423/job/141458076634) GitHub запустил e2e-задачу на Ubuntu 26.04.1. Playwright 1.60.0 остановился на установке Chromium с ошибкой `Playwright does not support chromium on ubuntu26.04-x64`. Шаг запуска сценариев был пропущен.

В `.github/workflows/ci.yml` для e2e закреплена Ubuntu 24.04. Версия Playwright, шаги установки и сами сценарии сохранены.

- YAML прочитан через `js-yaml`. Проверено значение `runs-on` для e2e.
- Dry run установщика Playwright для Ubuntu 24.04 указал Linux-сборки Chromium и Chromium Headless Shell.
- Прошли `npm test` (292 теста), `npx tsc --noEmit`, `npm run lint` и `npm run build`.
- Playwright обнаружил шесть сценариев. Локальный прогон остановился на запрете открыть порт 4173. Проверка полного прогона остаётся за следующим запуском GitHub Actions после публикации правки.

External review skipped: ask-ollama unavailable or timed out.
