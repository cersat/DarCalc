
	// =============================================================================================
	// Public API
	// =============================================================================================
	const big = v => (typeof v === 'bigint' ? v : BigInt(String(v).trim()));

	// ---- numbers ----
	function gcdLcm(a, b, opts) {
		a = big(a); b = big(b);
		if (a === 0n || b === 0n) throw new Error('gcdLcm: numbers must be non-zero');
		const g = gcd(a, b), l = ((a < 0n ? -a : a) * (b < 0n ? -b : b)) / g;
		const d = commonDivisors(g);
		return { gcd: g, lcm: l, divisors: d.divisors, divisorsTruncated: d.truncated };
	}
	function isPrime(n) { return isProbablePrime(big(n)); }
	function factorizeInteger(n) {
		const r = factorize(big(n) < 0n ? -big(n) : big(n));
		return { factors: Array.from(r.factors.entries()).map(([p, e]) => ({ prime: p, exponent: e })), complete: r.complete, remainder: r.remainder === undefined ? null : r.remainder };
	}
	function toBase(n, radix) { return big(n).toString(radix); }

	// ---- equations ----
	function resetEquationPage(input, o) {
		for (const k in unknownFlags) delete unknownFlags[k];
		for (const k in varValues) delete varValues[k];
		for (const k of Object.keys(__els)) if (k.indexOf('var-') === 0) delete __els[k];
		if (Array.isArray(o.unknown)) {
			unknownFlags.x = false;
			o.unknown.forEach(n => { unknownFlags[n] = true; });
		}
		const vals = o.values || {};
		for (const k of Object.keys(vals)) varValues[k] = String(vals[k]);
		document.getElementById('eqInput').value = String(input);
		document.getElementById('eqRadians').checked = !!o.radians;
		document.getElementById('eqFractionMode').checked = !!o.fractions;
	}
	function solve(input, options) {
		const o = options || {};
		resetEquationPage(input, o);
		calcEquation();
		const err = document.getElementById('err-equation');
		const out = document.getElementById('equationOut');
		const steps = document.getElementById('equationSteps');
		const stepText = document.getElementById('equationStepsBody').textContent;
		const failed = err.style.display === 'block';
		return {
			ok: !failed,
			answer: failed ? '' : out.textContent,
			error: failed ? err.textContent : null,
			steps: steps.style.display === 'none' || !stepText ? [] : stepText.split('\n'),
		};
	}
	// a plain calculator: no unknowns, every letter must have a value
	function evaluate(expr, options) {
		const o = Object.assign({}, options || {}, { unknown: [] });
		return solve(expr, o);
	}

	// ---- number facts (the "Число" tab, without the drawing) ----
	function numberInfo(input) {
		['numberFacts'].forEach(id => { document.getElementById(id).innerHTML = ''; });
		['numberFactorization', 'numberDivisors', 'numberMultiples', 'numberFactorizations', 'numberFactorizationsTitle', 'numberFactorTitle'].forEach(id => { document.getElementById(id).textContent = ''; });
		document.getElementById('numberInput').value = String(input);
		calcNumberInfo();
		const err = document.getElementById('err-number');
		if (err.style.display === 'block') return { ok: false, error: err.textContent };
		const text = id => document.getElementById(id).textContent;
		const isInteger = document.getElementById('numberDivisorsBlock').style.display !== 'none';
		const showDecomp = document.getElementById('numberFactorizationsBlock').style.display !== 'none';
		return {
			ok: true, error: null,
			kind: isInteger ? 'integer' : 'fraction',
			facts: document.getElementById('numberFacts').children.map(row => ({ label: row.children[0].textContent, value: row.children[1].textContent })),
			factorizationTitle: text('numberFactorTitle'),
			factorization: text('numberFactorization'),
			divisors: isInteger ? text('numberDivisors') : null,
			firstMultiples: text('numberMultiples'),
			decompositionsTitle: isInteger && showDecomp ? text('numberFactorizationsTitle') : null,
			decompositions: isInteger && showDecomp ? text('numberFactorizations') : null,
		};
	}

	// ---- formulas ----
	const formulas = {
		builtin: () => BUILTIN_FORMULAS.map(f => ({ name: f.name, text: f.text, vars: Object.assign({}, f.vars) })),
		// solve a formula text like 'S = pi*r^2': give the known values, the one missing letter is found
		solve(formulaText, values, options) {
			const o = options || {}, saved = savedFormulas;
			savedFormulas = [{ name: 'f', text: String(formulaText) }];
			try {
				renderFormulaSelect('s0');
				document.getElementById('formulaSelect').value = 's0';
				renderFormulaVars();
				const vals = values || {};
				for (const n of eqLetters(String(formulaText))) document.getElementById('fvar-' + n).value = n in vals ? String(vals[n]) : '';
				document.getElementById('formulaFractionMode').checked = !!o.fractions;
				document.getElementById('formulaSteps').style.display = 'none';
				calcFormula();
				const err = document.getElementById('err-formula');
				const failed = err.style.display === 'block';
				const sub = document.getElementById('formulaSubOut');
				const steps = document.getElementById('formulaSteps');
				return {
					ok: !failed,
					answer: failed ? '' : document.getElementById('formulaOut').textContent,
					general: sub.style.display === 'block' ? sub.textContent : null,
					error: failed ? err.textContent : null,
					steps: steps.style.display === 'none' ? [] : document.getElementById('formulaStepsBody').textContent.split('\n'),
				};
			} finally { savedFormulas = saved; }
		},
	};

	// ---- sets: "x | x > 0", "x, y | x - y > 0; x - y < 5" ----
	// The search is resumable: the same text and domain continue where the last call stopped.
	// domain: 'Z' integers, 'N0' non-negative integers, 'N1' natural numbers.
	const sets = {
		elements(text, options) {
			const o = options || {};
			const from = o.from || 1, to = o.to || 20;
			document.getElementById('setInput').value = String(text);
			document.getElementById('setDomain').value = o.domain || 'Z';
			document.getElementById('setFrom').value = String(from);
			document.getElementById('setTo').value = String(to);
			document.getElementById('setCheck').value = '';
			document.getElementById('err-set').style.display = 'none';
			calcSets();
			const err = document.getElementById('err-set');
			if (err.style.display === 'block') return { ok: false, error: err.textContent };
			const st = setState;
			const warn = document.getElementById('setWarn');
			return {
				ok: true, error: null,
				elements: st.found.slice(from - 1, to).map(v => v.slice()),
				found: st.found.length,
				done: st.done, reason: st.reason, paused: st.paused,
				status: document.getElementById('setStatus').textContent,
				warning: warn.style.display === 'none' ? null : document.getElementById('setWarnText').textContent,
				canDeepen: document.getElementById('setDeepen').style.display !== 'none',
			};
		},
		// search deeper when the set looked finite ("quiet" stop); then call elements() again
		deepen() {
			if (setState && setState.done && setState.reason === 'quiet') { setState.patience *= 5; setState.done = false; setState.reason = null; }
		},
		// is the tuple a member? values: '3' or '2, 5'
		contains(text, valuesText, options) {
			const o = options || {};
			document.getElementById('setInput').value = String(text);
			document.getElementById('setDomain').value = o.domain || 'Z';
			document.getElementById('setCheck').value = String(valuesText);
			document.getElementById('err-set').style.display = 'none';
			checkSetMember();
			const err = document.getElementById('err-set');
			if (err.style.display === 'block') return { ok: false, error: err.textContent, member: null };
			const t = document.getElementById('setCheckOut').textContent;
			return { ok: /^[\u2208\u2209]/.test(t), error: /^[\u2208\u2209]/.test(t) ? null : t, member: t[0] === '\u2208' ? true : t[0] === '\u2209' ? false : null, text: t };
		},
	};

	// ---- units and numeral systems ----
	const units = {
		categories() {
			const out = {};
			for (const k of Object.keys(UNIT_CATEGORIES)) {
				out[k] = { base: UNIT_CATEGORIES[k].base || null, units: UNIT_CATEGORIES[k].units.map(u => ({ id: u.id, label: u.label, radix: u.radix || null })) };
			}
			return out;
		},
		// category: 'length', 'area', …, 'temperature', 'numsys'; from/to are unit ids ('m', 'km', 'r10', 'r2' …)
		convert(category, from, to, value) {
			document.getElementById('unitCategory').value = category;
			document.getElementById('unitFrom').value = from;
			document.getElementById('unitTo').value = to;
			document.getElementById('unitValue').value = String(value);
			document.getElementById('err-units').style.display = 'none';
			calcUnits();
			const err = document.getElementById('err-units');
			if (err.style.display === 'block') return { ok: false, error: err.textContent, result: '' };
			return { ok: true, error: null, result: document.getElementById('unitsOut').textContent };
		},
	};

	// ---- geometry ("Пространство") ----
	const space = {
		compute: spCompute,
		parseName: spParseName, nameToString: spNameStr, freeName: spFreeName,
		parseCoord: spParseCoord, coordToString: qText,
		lengthText: spLenText, lengthSumText: spLenSumText, angleText: spAngleText,
	};

	const api = {
		gcdLcm, isPrime, factorize: factorizeInteger, toBase,
		solve, evaluate, numberInfo, formulas, sets, units, space,
		// exact fractions and expressions (BigInt based), for building on top of the engine
		internals: { fracOf, fAdd, fSub, fMul, fDiv, fracToStr, formatFraction, parseGeneric, nodeToStr, evalFraction },
	};
