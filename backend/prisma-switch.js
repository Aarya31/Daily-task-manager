const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const schemaPath = path.join(__dirname, 'prisma', 'schema.prisma');
const target = process.argv[2]; // 'sqlite' or 'postgres'

if (!['sqlite', 'postgres'].includes(target)) {
  console.error('Usage: node prisma-switch.js [sqlite|postgres]');
  process.exit(1);
}

let schema = fs.readFileSync(schemaPath, 'utf8');

if (target === 'postgres') {
  schema = schema.replace(/provider\s*=\s*"sqlite"/g, 'provider = "postgresql"');
  console.log('🔄 Switched Prisma provider to PostgreSQL.');
} else {
  schema = schema.replace(/provider\s*=\s*"postgresql"/g, 'provider = "sqlite"');
  console.log('🔄 Switched Prisma provider to SQLite.');
}

fs.writeFileSync(schemaPath, schema, 'utf8');

console.log('⚡ Regenerating Prisma Client...');
try {
  execSync('npx prisma generate', { stdio: 'inherit' });
} catch (err) {
  console.error('Error generating Prisma Client:', err.message);
  process.exit(1);
}
