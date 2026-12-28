FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production PORT=3000 DATA_DIR=/data
RUN mkdir -p /data && chown node:node /data && node -e "require('node:sqlite')"
COPY --chown=node:node package.json zones.json nationalNames.txt *.js ./
COPY --chown=node:node public/ ./public/
RUN node -e "require('./people')"
USER node
EXPOSE 3000
CMD ["node", "server.js"]
