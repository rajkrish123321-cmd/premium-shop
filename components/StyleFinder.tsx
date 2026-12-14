/* eslint-disable @next/next/no-img-element */
"use client";

import { useState } from "react";

type FinderProduct = {
	id: number;
	name: string;
	category: string;
	finish: string;
	price: number;
	image: string;
};

type StyleFinderProps = {
	products: FinderProduct[];
	onAdd: (id: number) => void;
};

const OCCASIONS: Record<string, string[]> = {
	Wedding: ["Maang Tikka", "Waist Chains", "Necklaces", "Jhumki Earrings"],
	Festival: ["Jhumki Earrings", "Necklaces", "Maang Tikka", "Dangler Earrings"],
	Everyday: ["Dangler Earrings", "Jhumki Earrings"],
};

const BUDGETS = [
	{ label: "Up to ₹300", max: 300 },
	{ label: "Up to ₹700", max: 700 },
	{ label: "Any budget", max: Number.POSITIVE_INFINITY },
];

export default function StyleFinder({ products, onAdd }: StyleFinderProps) {
	const [occasion, setOccasion] = useState<string | null>(null);
	const [budget, setBudget] = useState<number | null>(null);

	const picks = (() => {
		if (!occasion || budget === null) return [];
		const fits = products.filter(product => OCCASIONS[occasion].includes(product.category));
		const inBudget = fits.filter(product => product.price <= budget);
		return (inBudget.length ? inBudget : [...fits].sort((a, b) => a.price - b.price).slice(0, 2)).slice(0, 4);
	})();

	const [addedAll, setAddedAll] = useState(false);
	const addAll = () => {
		picks.forEach(product => onAdd(product.id));
		setAddedAll(true);
	};

	const reset = () => {
		setOccasion(null);
		setBudget(null);
		setAddedAll(false);
	};

	return <section className="style-finder" id="style-finder" aria-labelledby="style-finder-title">
		<div className="style-finder-intro">
			<p className="section-kicker">Style finder</p>
			<h2 id="style-finder-title">Not sure what suits the occasion?</h2>
			<p>Answer two quick questions and we&apos;ll pick pieces for you.</p>
		</div>
		<div className="style-finder-card">
			{!occasion && <>
				<span className="style-finder-step">Question 1 of 2</span>
				<h3>What&apos;s the occasion?</h3>
				<div className="style-finder-options">{Object.keys(OCCASIONS).map(option => <button key={option} type="button" className="category-chip" onClick={() => setOccasion(option)}>{option}</button>)}</div>
			</>}
			{occasion && budget === null && <>
				<span className="style-finder-step">Question 2 of 2</span>
				<h3>Your budget per piece?</h3>
				<div className="style-finder-options">{BUDGETS.map(option => <button key={option.label} type="button" className="category-chip" onClick={() => setBudget(option.max)}>{option.label}</button>)}</div>
				<button type="button" className="style-finder-reset" onClick={reset}>Back</button>
			</>}
			{occasion && budget !== null && <>
				<span className="style-finder-step">Your picks for {occasion.toLowerCase()}</span>
				<div className="style-finder-picks">{picks.map(product => <article key={product.id}>
					<img src={product.image} alt={product.name} />
					<strong>{product.name}</strong>
					<span>₹{product.price.toLocaleString("en-IN")}</span>
					<button type="button" className="product-add-button" onClick={() => onAdd(product.id)}>Add to bag</button>
				</article>)}</div>
				<div className="style-finder-actions">
					{picks.length > 1 && <button type="button" className="product-buy-button" onClick={addAll} disabled={addedAll}>{addedAll ? "All added to your bag ✓" : `Add all ${picks.length} to bag · ₹${picks.reduce((sum, product) => sum + product.price, 0).toLocaleString("en-IN")}`}</button>}
					<button type="button" className="style-finder-reset" onClick={reset}>Start again</button>
				</div>
			</>}
		</div>
	</section>;
}
