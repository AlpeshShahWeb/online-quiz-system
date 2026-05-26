require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');
const pgSession = require('connect-pg-simple')(session);
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const methodOverride = require('method-override');

const os = require('os');
const config = require('./config');
const logger = require('./config/logger');
const swaggerSpec = require('./config/swagger');
const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const db = require('./models');

const app = express();

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    useDefaults: false,
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'", 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'code.jquery.com'],
      styleSrc: ["'self'", "'unsafe-inline'", 'cdn.jsdelivr.net', 'cdnjs.cloudflare.com', 'fonts.googleapis.com', 'cdn.datatables.net'],
      fontSrc: ["'self'", 'cdnjs.cloudflare.com', 'fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'blob:'],
      connectSrc: ["'self'"],
      formAction: ["'self'"],
    },
  },
}));

app.use(cors({ origin: true, credentials: true }));
app.use(compression());
app.use(morgan(config.app.env === 'production' ? 'combined' : 'dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: 'Too many login attempts.' },
});
app.use('/auth/login', authLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(methodOverride('_method'));

// Session
app.use(session({
  store: new pgSession({
    conObject: {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    },
    tableName: 'session',
    createTableIfMissing: true,
  }),
  secret: config.session.secret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: config.app.env === 'production',
    httpOnly: true,
    maxAge: config.session.timeout,
  },
}));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Global template variables
app.use((req, res, next) => {
  res.locals.appName = config.app.name;
  res.locals.appUrl = config.app.url;
  res.locals.currentPath = req.path;
  next();
});

// Swagger API docs
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// PWA manifest & service worker
app.get('/manifest.json', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'manifest.json'));
});

// Routes
app.use('/', routes);
app.get('/', (_req, res) => res.redirect('/auth/login'));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(notFound);
app.use(errorHandler);

const PORT = config.app.port;

const startServer = async () => {
  try {
    await db.sequelize.authenticate();
    logger.info('Database connected successfully');

    if (config.app.env === 'development') {
      await db.sequelize.sync({ alter: false });
    }

    app.listen(PORT, () => {
      const ifaces = os.networkInterfaces();
      let networkUrl = '';
      for (const name of Object.keys(ifaces)) {
        for (const iface of ifaces[name]) {
          if (iface.family === 'IPv4' && !iface.internal) {
            networkUrl = `http://${iface.address}:${PORT}`;
            break;
          }
        }
        if (networkUrl) break;
      }

      logger.info(`${config.app.name} running on ${config.app.url}`);
      console.log(`\n  🚀 Server: ${config.app.url}`);
      console.log(`  🌐 Network: ${networkUrl || 'Not available'}`);
      console.log(`  📚 API Docs: ${config.app.url}/api-docs`);
      console.log(`  💚 Health: ${config.app.url}/health\n`);
    });
  } catch (err) {
    logger.error('Unable to start server:', err);
    process.exit(1);
  }
};

startServer();

module.exports = app;
