import { useNavigate } from "react-router-dom";

function Onboarding3() {
  const navigate = useNavigate();

  return (
    <main className="flex min-h-screen flex-col bg-background px-6 py-8">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center text-center">
        <div className="mb-10 flex h-48 w-48 items-center justify-center rounded-[2.5rem] bg-white p-6 shadow-[6px_6px_0_rgba(14,11,31,0.8)]">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-4xl">
            📍
          </div>
        </div>

        <h1 className="font-display text-2xl font-bold leading-tight text-white">
          Trouve des objets
          <br />
          <span className="text-primary">près de chez toi</span>
        </h1>

        <p className="mt-5 max-w-sm text-base leading-6 text-white/90">
          Indique ta ville pour découvrir les objets proposés par les
          étudiants autour de toi.
        </p>

        <button
          type="button"
          className="mt-6 w-full rounded-2xl bg-white px-5 py-3.5 text-left text-sm font-medium text-muted shadow-sm ring-1 ring-black/5"
        >
          Choisir ma ville
        </button>
      </div>

      <div className="mx-auto w-full max-w-md">
        <button
          type="button"
          onClick={() => navigate("/onboarding4")}
          className="w-full rounded-2xl bg-primary px-6 py-4 text-base font-bold text-text shadow-[4px_4px_0_rgba(14,11,31,0.8)] transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
        >
          Découvrir StudentSwap
        </button>

        <div className="mt-5 flex justify-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
          <span className="h-2.5 w-7 rounded-full bg-primary" />
        </div>
      </div>
    </main>
  );
}

export default Onboarding3;