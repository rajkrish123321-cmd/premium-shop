"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AuthExperience } from "./auth-experience";

export default function LoginPage() {
	return (
		<Suspense fallback={<main className="au"><section className="au-panel"><div className="au-card"><p className="au-intro">Loading...</p></div></section></main>}>
			<LoginMode />
		</Suspense>
	);
}

function LoginMode() {
	const searchParams = useSearchParams();
	return <AuthExperience signUp={searchParams.get("mode") === "signup"} />;
}
