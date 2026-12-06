FROM node:22-bookworm-slim

ENV NODE_ENV=production

WORKDIR /app

COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force

COPY --chown=node:node server.js db.js config.js config.example.json routes.json ./
COPY --chown=node:node deleteUser.js utils.js checkUser.js ./

USER node

CMD ["node", "server.js"]
