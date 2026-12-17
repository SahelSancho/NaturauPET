# NaturauPet

1. `cd backend`, copie `.env.example` para `.env` e preencha JWT_SECRET e ADMIN_PASSWORD.
2. `docker compose up -d && npm install && npx prisma generate && npx prisma migrate deploy && npm run prisma:seed && npm run dev`
3. Em outro terminal: `cd frontend && npm install && npm run dev` (http://localhost:8443).

Já usam a API: login, empresa, clientes e cachorros. As demais telas ainda guardam dados no navegador.
