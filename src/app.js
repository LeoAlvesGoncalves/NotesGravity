import express from 'express';
import cors from 'cors';
import { env } from './configs/env.js';
import { routes } from './routes/index.js';
import {
  notFoundMiddleware,
  errorMiddleware,
} from './middleware/errorMiddleware.js';

const app = express();

app.use(
  cors({
    origin: env.corsOrigin,
  }),
);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use(routes);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export { app };
