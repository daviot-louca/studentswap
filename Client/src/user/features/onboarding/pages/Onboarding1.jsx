import { useNavigate } from "react-router-dom";

function Onboarding1() {
    const navigate = useNavigate();

    return (
        <main className="flex min-h-screen flex-col bg-background px-6 py-8">
            <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center text-center">
                <div className="mb-10 flex h-48 w-48 items-center justify-center rounded-[2.5rem] bg-white p-5 shadow-[6px_6px_0_rgba(14,11,31,0.8)]">
                    <img
                        src="/images/Mascotte.webp"
                        alt="Mascotte StudentSwap"
                        className="h-full w-full object-contain"
                    />
                </div>

                <h1 className="font-display text-2xl font-bold leading-tight text-white">
                    Bienvenue sur
                    <br />
                    <span className="text-primary">StudentSwap</span>
                </h1>

                <p className="mt-5 max-w-sm text-base leading-6 text-white/90">
                    Échange, donne et trouve des objets entre étudiants près de chez
                    toi.
                </p>
            </div>

            <div className="mx-auto w-full max-w-md">
                <button
                    type="button"
                    onClick={() => navigate("/onboarding2")}
                    className="w-full rounded-2xl bg-primary px-6 py-4 text-base font-bold text-text shadow-[4px_4px_0_rgba(14,11,31,0.8)] transition hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                >
                    C’est parti
                </button>

                <div className="mt-5 flex justify-center gap-2">
                    <span className="h-2.5 w-7 rounded-full bg-primary" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/40" />
                </div>
            </div>
        </main>
    );
}

export default Onboarding1;