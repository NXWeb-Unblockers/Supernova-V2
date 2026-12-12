FROM node:24-alpine
# Create app directory
WORKDIR /usr/src/app

COPY ./ ./

RUN npm ci --omit=dev
RUN npm run build

CMD [ "node", "./dist/index.js" ]