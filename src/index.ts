import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import { env } from './config/env';

const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: env.isProduction ? env.FRONTEND_URL : '*',
  },
});

server.listen(env.PORT, () => {
  console.log(`Servidor SmartEdu corriendo en http://localhost:${env.PORT} (${env.NODE_ENV})`);
});