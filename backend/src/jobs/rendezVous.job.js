import { runRendezVousReminders } from "../modules/rendezVous/rendezVous.service.js";

const INTERVAL = 5 * 60 * 1000;

const run = async () => {
  try {
    await runRendezVousReminders();
  } catch (error) {
    console.error("Erreur tâche rendez-vous :", error?.message || error);
  }
};

// Rappels, annulations des rendez-vous non confirmés et fin des suspensions
export const startRendezVousJob = () => {
  run();
  setInterval(run, INTERVAL).unref();
};
