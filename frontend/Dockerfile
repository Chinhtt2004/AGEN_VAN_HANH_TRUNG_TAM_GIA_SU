FROM node:22-alpine

WORKDIR /app

RUN npm config set registry https://registry.npmjs.org/

COPY package*.json ./
RUN npm ci --legacy-peer-deps

COPY . .

EXPOSE 5173
CMD ["npm", "run", "dev"]
