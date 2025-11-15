FROM node:22-alpine

# Аргументы для пользователя
ARG USER_ID=1000
ARG GROUP_ID=1000

WORKDIR /app

# Устанавливаем только необходимые инструменты
RUN apk add --no-cache curl shadow

# Создаем пользователя с тем же ID, что и хост-пользователь
RUN groupadd -g ${GROUP_ID} appuser || true \
    && useradd -u ${USER_ID} -g ${GROUP_ID} -m appuser || true \
    && chown -R ${USER_ID}:${GROUP_ID} /app

# Порт для приложения
EXPOSE 3000

RUN npm i -g npm pnpm

# Переключаемся на пользователя
USER ${USER_ID}:${GROUP_ID}

# Сервер запускается через docker-compose command
CMD ["sh", "-c", "echo 'Container is ready to run commands' && tail -f /dev/null"]