FROM node:22-alpine AS build
WORKDIR /app
RUN npm install --global npm@11.21.2 && test "$(npm --version)" = "11.21.2"
COPY package.json ./
RUN npm install --ignore-scripts --no-fund \
 && npm audit fix --ignore-scripts --no-fund \
 && npm audit --audit-level=high
COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src
RUN npm run build

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN addgroup -S noviq && adduser -S noviq -G noviq
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/prisma ./prisma
USER noviq
EXPOSE 8080
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
