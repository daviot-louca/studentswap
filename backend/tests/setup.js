// Garde-fou : refuse de lancer les tests sur une base qui n'est pas une base de test
if (!String(process.env.DB_NAME || "").endsWith("_test")) {
  throw new Error(
    `Tests bloqués : DB_NAME="${process.env.DB_NAME}" n'est pas une base de test (*_test).`,
  );
}
