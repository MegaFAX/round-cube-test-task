# The Last of Guss

Тестовое задание - браузерная игра "The Last of Guss".

## Описание

Игра, в которой игроки тапают по виртуальному гусю с мутацией G-42, чтобы заработать очки. Каждый тап дает 1 очко, каждый 11-й тап дает 10 очков. Игра проходит в раундах с ограниченным временем.

## Технологии

### Backend
- **Node.js** + **TypeScript** (strict mode)
- **NestJS** - фреймворк для API
- **PostgreSQL** - база данных
- **TypeORM** - ORM для работы с БД
- **Redis** - для хранения refresh токенов
- **JWT** - для аутентификации

### Frontend
- **React** + **TypeScript**
- **Vite** - сборщик
- **React Router DOM** - маршрутизация

### Инфраструктура
- **Docker Compose** - для запуска всех сервисов

## Запуск проекта

### Требования
- Docker и Docker Compose
- Git

### Шаги запуска

1. Клонируйте репозиторий:
```bash
git clone <repository-url>
cd round-cube
```

2. Создайте файлы с переменными окружения из примеров:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
cp .env.example .env
```

При необходимости отредактируйте значения в созданных `.env` файлах.

3. Запустите все сервисы через Docker Compose:
```bash
docker compose up -d
```

4. Дождитесь запуска всех сервисов (можно проверить статус):
```bash
docker compose ps
```

Миграции базы данных применяются автоматически при запуске.

5. Откройте приложение в браузере:
- Frontend: http://localhost:4200
- Backend API: http://localhost:3000
- Swagger документация: http://localhost:3000/api/docs

## Остановка проекта

```bash
docker compose down
```

Для полной очистки (включая volumes):
```bash
docker compose down -v
```

## Основные функции

- **Аутентификация**: Автоматическая регистрация при первом входе (username/password)
- **Роли пользователей**:
  - `survivor` - обычный игрок (может тапать)
  - `admin` - администратор (может создавать раунды и тапать)
  - `nikita` - специальная роль (тапы не засчитываются в статистику)
- **Раунды**: Создание раундов с cooldown и активной фазой
- **Тапы**: Атомарное обновление счетчиков с защитой от race conditions

## Структура проекта

```
round-cube/
├── backend/          # NestJS приложение
├── frontend/         # React приложение
├── compose.yml       # Docker Compose конфигурация
└── README.md         # Этот файл
```
