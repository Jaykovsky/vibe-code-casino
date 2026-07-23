import { prisma } from "../src/lib/prisma";
import { auth } from "../src/lib/auth";

/**
 * Seeds a demo account through the real better-auth sign-up flow (not a
 * hand-rolled password hash) so it logs in exactly like any other user.
 */
async function main() {
  const existing = await prisma.user.findUnique({ where: { username: "demo" } });
  if (existing) {
    console.log("El usuario demo ya existe, no se vuelve a crear.");
    return;
  }

  await auth.api.signUpEmail({
    body: {
      email: "demo@players.local",
      password: "demo1234",
      name: "Jugador Demo",
      username: "demo",
    } as never,
  });

  console.log("Usuario demo creado -> usuario: demo / contraseña: demo1234");
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
