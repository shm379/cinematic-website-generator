# Cinemate — production image
# Build:  docker build -t cinemate .
# Run:    docker run -p 3000:3000 cinemate
# Works out of the box with Coolify (Dockerfile build pack) — see README.

FROM node:22-alpine AS base
# Default port; platforms (Coolify, etc.) may override PORT at runtime and
# server.js binds exactly to it on 0.0.0.0.
ENV PORT=3000
WORKDIR /app

# express is a devDependency because the PUBLISHED npm package is the generator
# library + CLI, which need nothing at runtime — a consumer running
# `npx cinemate` should not pull express's tree to render one HTML file. The
# demo server in this image does need it, hence --include=dev.
#
# NODE_ENV is deliberately set AFTER the install: npm treats
# NODE_ENV=production as implying --omit=dev, which would win over the flag
# and leave the image without express.
COPY package.json package-lock.json ./
# Fail the build if npm exits without materializing the server runtime.
RUN npm ci --include=dev --no-audit --no-fund && node -e "require('express')" && npm cache clean --force
ENV NODE_ENV=production

# App source (public/, server.js, generator.js, etc.)
# Restricted file modes in a deployment checkout must not block the node user.
COPY --chown=node:node server.js healthcheck.js ./
COPY --chown=node:node public/ ./public/

# Run as the unprivileged node user
USER node
RUN node -e "require('./public/generator'); require('fs').accessSync('server.js', 4)"

EXPOSE 3000

# Container health — server.js exposes /healthz (honours $PORT)
HEALTHCHECK --interval=30s --timeout=4s --start-period=8s --retries=3 \
  CMD ["node", "healthcheck.js"]

CMD ["node", "server.js"]
