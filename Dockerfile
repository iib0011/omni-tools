FROM node:20 AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY nginx/05-base-url.envsh /docker-entrypoint.d/05-base-url.envsh

RUN sed -i 's/application\/javascript.*js;/application\/javascript                js mjs;/' /etc/nginx/mime.types

RUN chmod +x /docker-entrypoint.d/05-base-url.envsh

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
