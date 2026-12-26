import { app } from './app.js';
import { config } from './config.js';
import { prisma } from './db.js';

async function start() {
  try {
    await prisma.$connect();
    console.log('✅ FixMate database connected via Prisma ORM');
  } catch (err) {
    console.error('❌ Database connection failed:', err);
    process.exit(1);
  }

  app.listen(config.port, () => {
    console.log(`🚀 FixMate API running at http://localhost:${config.port}`);
    console.log(`   Payment mode: ${config.isRazorpayConfigured ? 'Razorpay Test' : 'Demo Only (Cash on Service + Test Checkout)'}`);
  });
}

start();

