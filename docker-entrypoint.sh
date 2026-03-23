#!/bin/sh
set -e

# Aguarda o Postgres aceitar conexões (até ~2 minutos)
echo "Aguardando Postgres em postgres:5432..."
for i in $(seq 1 60); do
  if node -e "
    const n=require('net');const s=new n.Socket();s.setTimeout(2000);
    s.on('connect',()=>{s.destroy();process.exit(0)});
    s.on('error',()=>process.exit(1));s.on('timeout',()=>{s.destroy();process.exit(1)});
    s.connect(5432,'postgres');
  " 2>/dev/null; then
    echo "Postgres pronto!"
    break
  fi
  if [ $i -eq 60 ]; then
    echo "Timeout: Postgres não respondeu em 2 minutos"
    exit 1
  fi
  echo "Tentativa $i/60 - aguardando 2s..."
  sleep 2
done

# Migrações
echo "Executando migrações..."
pnpm prisma migrate deploy 2>/dev/null || pnpm prisma migrate dev --name init --skip-seed

# Inicia a aplicação
exec pnpm start:dev
