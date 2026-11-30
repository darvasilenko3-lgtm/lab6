# Сервіс скорочення посилань (URL Shortener API)

Лабораторна робота № 6 
Проєкт реалізовано за підходом **design-first** (OpenAPI 3.0) на базі **Express.js 5** та **PostgreSQL** (`pg-promise`) із запуском у контейнерах **Docker Compose**.

* **Авторка:** Василенко Дарина
* **Репозиторій:** https://github.com/darvasilenko3-lgtm/lab6

---

## Стек технологій

* **Середовище виконання та фреймворк:** Node.js, Express.js 5
* **База даних:** PostgreSQL 16 (бібліотека `pg-promise`)
* **Документація та специфікація API:** OpenAPI 3.0.3 (`openapi.yaml`), Swagger UI (`swagger-ui-express`), Redocly CLI
* **Контейнеризація:** Docker, Docker Compose

---

## Структура проєкту

```text
lab6_web/
├── db/
│   └── init.sql              # DDL-скрипт створення таблиці links, обмежень та індексу
├── src/
│   ├── repositories/
│   │   └── linksRepo.js      # Робота з PostgreSQL (CRUD, перевірка унікальності, лічильник переходів)
│   ├── routes/
│   │   ├── linksRoutes.js    # REST-маршрути /api/links
│   │   └── redirectRoutes.js # Маршрут перенаправлення GET /:code
│   ├── utils/
│   │   └── validation.js     # Валідація URL, короткого коду, пагінації та клас HttpError
│   ├── app.js                # Ініціалізація Express, Swagger UI, /health та централізована обробка помилок
│   ├── db.js                 # Конфігурація підключення до PostgreSQL через pg-promise
│   └── server.js             # Точка входу та запуск HTTP-сервера
├── .env.sample               # Шаблон змінних середовища
├── .gitignore                # Виключення node_modules та .env із Git
├── compose.yaml              # Конфігурація сервісів api та db (з healthcheck і volume)
├── Dockerfile                # Інструкція збірки образу Node.js-сервера
├── openapi.yaml              # Специфікація REST API (OpenAPI 3.0.3)
├── package.json              # Залежності проєкту та npm-скрипти
├── README.md                 # Документація проєкту
└── test.txt                  # Набір тестових HTTP-запитів для перевірки ендпоінтів