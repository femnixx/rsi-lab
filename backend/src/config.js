import dotenv from 'dotenv';
dotenv.config();

const required = ['DATABASE_URL', 'JWT_SECRET'];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required env var: ${key}`);
  }
}

export const config = {
  databaseUrl: process.env.NODE_ENV === 'test' ? process.env.TEST_DATABASE_URL : process.env.DATABASE_URL,
  testDatabaseUrl: process.env.TEST_DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '7d',
  port: Number(process.env.PORT ?? 4000),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  uploadDir: process.env.UPLOAD_DIR ?? './uploads',
  maxUploadMb: Number(process.env.MAX_UPLOAD_MB ?? 20),
  checkinGraceMinutes: Number(process.env.CHECKIN_GRACE_MINUTES ?? 15),
  materialAccessMode: process.env.MATERIAL_ACCESS_MODE ?? 'registered',
  attendancePollSeconds: Number(process.env.ATTENDANCE_POLL_SECONDS ?? 5),
  nodeEnv: process.env.NODE_ENV ?? 'development',
};

export const isProduction = config.nodeEnv === 'production';
