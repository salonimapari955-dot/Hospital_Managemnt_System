import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/auth.routes.js';
import departmentRoutes from './routes/department.routes.js';
import healthRoutes from './routes/health.routes.js';
import userRoutes from './routes/user.routes.js';

const app = express();

function getConfiguredOrigins() {
  return (process.env.CLIENT_URL || '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);
}

function isLocalhostOrigin(origin) {
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/$/, '');
      const isProduction = process.env.NODE_ENV === 'production';
      const isAllowed =
        getConfiguredOrigins().includes(normalizedOrigin) ||
        (!isProduction && isLocalhostOrigin(normalizedOrigin));

      if (isAllowed) {
        return callback(null, true);
      }

      const error = new Error('Origin is not allowed by CORS policy');
      error.statusCode = 403;
      return callback(error);
    },
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/departments', departmentRoutes);

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message;
  let errors = Array.isArray(error.errors) ? error.errors : undefined;

  if (error.name === 'ValidationError' && error.errors) {
    statusCode = 422;
    message = 'Validation failed';
    errors = Object.values(error.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (error.name === 'CastError') {
    statusCode = 422;
    message = 'Invalid request value';
  } else if (error.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(error.keyPattern || error.keyValue || {})[0];

    if (duplicateField === 'email') {
      message = 'A user with this email already exists';
    } else if (duplicateField === 'role') {
      message = 'A Super Admin account already exists';
    } else if (duplicateField === 'departmentName') {
      message = 'A department with this name already exists';
    } else if (duplicateField === 'departmentCode') {
      message = 'A department with this code already exists';
    } else {
      message = 'A record with the same value already exists';
    }
  }

  console.error(`Request error [${statusCode}]: ${error.message}`);

  const response = {
    success: false,
    message: statusCode >= 500 ? 'Internal server error' : message,
  };

  if (errors) {
    response.errors = errors;
  }

  return res.status(statusCode).json(response);
});

export default app;
