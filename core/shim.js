	// ---------------------------------------------------------------------------------------------
	// Headless stand-in for the page. The equation engine was written for the calculator page and
	// reads its inputs from / writes its answers to a few elements; this tiny registry plays them.
	// ---------------------------------------------------------------------------------------------
	const __els = {};
	function __makeEl(id) {
		const el = {
			value: '', textContent: '', checked: false, disabled: false, className: '', dataset: {},
			style: {}, children: [], selectionStart: 0, selectionEnd: 0, type: '', placeholder: '',
			addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute() { return null; },
			appendChild(c) { this.children.push(c); return c; }, contains() { return false; },
			focus() {}, blur() {}, click() {}, remove() {}, querySelector() { return null; }, querySelectorAll() { return []; },
			classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
			getBoundingClientRect() { return { width: 0, height: 0 }; },
			getContext() { return null; },
		};
		let _id, _html = '';
		Object.defineProperty(el, 'innerHTML', { get() { return _html; }, set(v) { _html = v; if (v === '') el.children.length = 0; } });
		Object.defineProperty(el, 'id', { get() { return _id; }, set(v) { _id = v; if (v) __els[v] = el; } });
		if (id) el.id = id;
		return el;
	}
	const document = {
		getElementById: id => __els[id] || __makeEl(id),
		createElement: () => __makeEl(null),
		createTextNode: t => ({ textContent: t }),
		querySelector: () => __makeEl(null),
		querySelectorAll: () => [],
		documentElement: { setAttribute() {}, getAttribute() { return 'dark'; } },
		body: { appendChild() {} },
		activeElement: null,
		addEventListener() {},
	};
	const window = { addEventListener() {}, devicePixelRatio: 1 };
	const localStorage = { getItem() { return null; }, setItem() {}, removeItem() {} };
	const navigator = {};
	const performance = { now: () => Date.now() };
	const getComputedStyle = () => ({ getPropertyValue: () => '' });
	__els['unitCategory'] = Object.assign(__makeEl('unitCategory'), { value: 'length' });
	__els['setDomain'] = Object.assign(__makeEl('setDomain'), { value: 'Z' });
