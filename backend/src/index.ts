import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import { createServer } from 'http'
import { Server } from 'socket.io'
import { env } from './config/env.js'
import { getAllowedOrigins, isOriginAllowed } from './config/cors.js'
import { swaggerSpec, swaggerUi, swaggerUiOptions } from './config/swagger.js'
import { errorHandler, notFoundHandler } from './middlewares/errorHandler.js'
import { apiRouter } from './routes/index.js'

const app = express()
const httpServer = createServer(app)

if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1)
}

const io = new Server(httpServer, {
  cors: {
    origin: getAllowedOrigins(),
    credentials: true,
  },
})

app.set('io', io)

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions))
app.get('/api-docs.json', (_req, res) => {
  res.json(swaggerSpec)
})

app.use(helmet())
app.use(cors({
  origin: (origin, callback) => {
    if (isOriginAllowed(origin)) {
      callback(null, true)
    } else {
      callback(null, false)
    }
  },
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: env.NODE_ENV === 'development' ? 1000 : 100,
  standardHeaders: true,
  legacyHeaders: false,
})
app.use('/api', limiter)

app.get('/', (_req, res) => {
  res.json({
    name: 'SAT2EZ API',
    status: 'running',
    environment: env.NODE_ENV,
    endpoints: {
      health: '/health',
      api: '/api',
      swagger: '/api-docs',
      openApiJson: '/api-docs.json',
      login: 'POST /api/auth/login',
    },
    ...(env.NODE_ENV !== 'production' && {
      message: 'Backend đang chạy. Mở frontend tại http://localhost:5173',
      demoAccount: {
        email: 'student@sat2ez.com',
        password: 'Password123!',
      },
    }),
  })
})

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/api', apiRouter)
app.use(notFoundHandler)
app.use(errorHandler)

io.on('connection', (socket) => {
  socket.on('join', (userId: string) => {
    socket.join(`user:${userId}`)
  })
})

httpServer.listen(env.PORT, () => {
  console.log(`SAT2EZ API running on http://localhost:${env.PORT}`)
})

export { app, io }
