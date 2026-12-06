"use client";
import { AreaSeries as e, BarSeries as t, BaselineSeries as n, CandlestickSeries as r, CrosshairMode as i, HistogramSeries as a, LineSeries as o, LineStyle as s, LineType as c, PriceScaleMode as l, createChart as u, createSeriesMarkers as d, createTextWatermark as f } from "lightweight-charts";
import { Fragment as p, jsx as m, jsxs as h } from "react/jsx-runtime";
import { useEffect as g, useRef as ee, useState as te } from "react";
// src/palette.ts
var _ = (e) => [
	1,
	3,
	5
].map((t) => Number.parseInt(e.slice(t, t + 2), 16)), ne = (e) => `#${e.map((e) => Math.round(e).toString(16).padStart(2, "0")).join("")}`;
function re(e, t) {
	let n = t > 0 ? 255 : 0, r = Math.abs(t);
	return ne(_(e).map((e) => e + (n - e) * r));
}
function ie(e, t) {
	let [n, r, i] = _(e);
	return `rgba(${n}, ${r}, ${i}, ${Math.max(0, Math.min(100, t)) / 100})`;
}
function v(e, t) {
	let n = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(e);
	if (!n) return ie(e, t);
	let [, r, i, a, o = "1"] = n, s = Number(o) * Math.max(0, Math.min(100, t)) / 100;
	return `rgba(${r}, ${i}, ${a}, ${Number(s.toFixed(3))})`;
}
var ae = {
	light: {
		background: "#ffffff",
		text: "#131722",
		grid: "#f0f3fa",
		border: "#e0e3eb",
		crosshair: "#9598a1",
		up: "#089981",
		down: "#f23645",
		volumeUp: "rgba(8, 153, 129, 0.35)",
		volumeDown: "rgba(242, 54, 69, 0.35)",
		line: "#2962ff",
		drawing: "#2962ff",
		alert: "#787b86",
		alertMarker: "#131722",
		crosshairLabel: "#131722",
		level: "#9598a1",
		sessionBreak: "#ff9800",
		weekend: "#2962ff",
		highLow: "#2962ff",
		watermark: "rgba(19, 23, 34, 0.07)",
		lastPriceLine: "",
		alertLabel: {
			background: "#ffffff",
			text: "#131722",
			removeHover: "#f0f3fa",
			divider: "#f1f3fb"
		}
	},
	dark: {
		background: "#0f0f0f",
		text: "#b8b8b8",
		grid: "#1d1d1d",
		border: "#2e2e2e",
		crosshair: "#8c8c8c",
		up: "#089981",
		down: "#f23645",
		volumeUp: "rgba(8, 153, 129, 0.35)",
		volumeDown: "rgba(242, 54, 69, 0.35)",
		line: "#2962ff",
		drawing: "#2962ff",
		alert: "#8c8c8c",
		alertMarker: "#ffffff",
		crosshairLabel: "#363a45",
		level: "#555555",
		sessionBreak: "#ff9800",
		weekend: "#2962ff",
		highLow: "#2a4a8f",
		watermark: "rgba(219, 219, 219, 0.07)",
		lastPriceLine: "",
		alertLabel: {
			background: "#131313",
			text: "#b8b8b8",
			removeHover: "#262626",
			divider: "#464646"
		}
	}
};
function oe(e) {
	let [t = 0, n = 0, r = 0] = _(e).map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function se(e) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) return "#ffffff";
	let t = oe(e), n = 1.05 / (t + .05);
	return (t + .05) / .05 > n ? "#000000" : "#ffffff";
}
// src/types.ts
var ce = ["visible", "all"], le = {
	crosshair: !0,
	crosshairDash: "dashed",
	crosshairWidth: 1,
	fontSize: 12,
	gridDash: "solid",
	gridHorizontal: !0,
	gridVertical: !1,
	highLowDash: "dotted",
	highLowRange: "visible",
	highLowWidth: 1,
	marginBottom: 25,
	marginRight: 10,
	marginTop: 10,
	scaleMode: "normal",
	sessionBreakDash: "solid",
	sessionBreakWidth: 1,
	sessionBreaks: !0,
	volumeHeight: 20,
	watermark: !0,
	weekends: !0,
	weekendOpacity: 8,
	upColor: null,
	downColor: null,
	borders: !0,
	wicks: !0,
	hollow: !1,
	lastPriceLine: !0,
	lastPriceLabel: !0,
	barCountdown: !0,
	highLow: !0,
	highLowColor: null,
	offSessionBars: !0,
	crosshairMagnet: !1,
	lastPriceLineWidth: 1,
	lastPriceLineDash: "dashed",
	lineChartWidth: 2,
	lineChartDash: "solid"
}, ue = {
	weekdays: [
		"Sun",
		"Mon",
		"Tue",
		"Wed",
		"Thu",
		"Fri",
		"Sat"
	],
	months: [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	],
	high: "High",
	low: "Low",
	legend: {
		open: "O",
		high: "H",
		low: "L",
		close: "C",
		volume: "Vol",
		change: "Chg",
		collapse: "Collapse legend",
		expand: "Expand legend"
	}
}, y = 86400, b = (e) => String(e).padStart(2, "0"), de = /* @__PURE__ */ new Map();
function fe(e, t) {
	let n = de.get(t);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: t,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric"
	}), de.set(t, n));
	let r = Object.fromEntries(n.formatToParts(/* @__PURE__ */ new Date(e * 1e3)).map((e) => [e.type, Number(e.value)]));
	return {
		year: r.year ?? 1970,
		month: r.month ?? 1,
		day: r.day ?? 1,
		hour: r.hour ?? 0,
		minute: r.minute ?? 0
	};
}
function x(e, t) {
	let { year: n, month: r, day: i, hour: a, minute: o } = fe(e, t);
	return Date.UTC(n, r - 1, i, a, o) / 1e3;
}
function pe(e, t) {
	let n = Math.floor(e / 60) * 60;
	return x(n, t) - n;
}
function me(e, t) {
	let n = x(e, t), r = Math.floor(n / y) * y;
	return r - pe(r - pe(e, t), t);
}
function he(e) {
	let t = /* @__PURE__ */ new Map(), n = (t) => x(t, e) - t;
	return (r) => {
		let i = Math.floor(r / y) * y, a = t.get(i);
		if (a === void 0) {
			let e = n(i);
			a = e === n(i + y) ? e : null, t.set(i, a);
		}
		return a === null ? x(r, e) : r + a;
	};
}
function ge(e, t) {
	let { year: n, month: r, day: i } = fe(e, t);
	return `${n}-${b(r)}-${b(i)}`;
}
function S(e, t) {
	let { hour: n, minute: r } = fe(e, t);
	return `${ge(e, t)} ${b(n)}:${b(r)}`;
}
// src/render/dash.ts
function _e(e, t) {
	return e === "dashed" ? [t * 4, t * 3] : e === "dotted" ? [.01, t * 2.5] : [];
}
// src/time/time.ts
var C = (e) => e, w = 2629746, T = 86400, E = 7 * T, ve = 4 * T, D = 5 * T;
function ye(e) {
	let t = e - ve, n = Math.floor(t / E);
	return n * D + Math.min(t - n * E, D);
}
var O = (e) => e >= 2629746 && e % 2629746 == 0, k = (e) => e <= T;
function A(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return t.getUTCFullYear() * 12 - 23640 + t.getUTCMonth();
}
function j(e) {
	return Date.UTC(1970, e, 1) / 1e3;
}
function be(e) {
	let t = A(e), n = j(t);
	return t + (e - n) / (j(t + 1) - n);
}
function M(e, t, n, r) {
	if (O(n)) {
		let r = be(e) + t * n / w, i = Math.floor(r), a = j(i);
		return a + (r - i) * (j(i + 1) - a);
	}
	if (!r) return e + t * n;
	let i = ye(e) + t * n, a = Math.floor(i / D);
	return ve + a * E + (i - a * D);
}
function xe(e, t, n, r) {
	return O(n) ? (be(t) - be(e)) * w / n : (r ? ye(t) - ye(e) : t - e) / n;
}
function Se(e, t) {
	if (O(t)) {
		let n = t / w;
		return j(Math.floor(A(e) / n) * n);
	}
	let n = t % E === 0 ? ve : 0;
	return Math.floor((e - n) / t) * t + n;
}
function Ce(e, t) {
	return O(t) ? j(A(e) + t / w) : e + t;
}
// src/time/timeTicks.ts
var we = 60, Te = 3600, N = 24 * Te, P = 30 * N, Ee = 12 * P, De = 12, Oe = [
	...[
		1,
		2,
		5,
		10,
		15,
		30
	].map((e) => e * we),
	...[
		1,
		2,
		3,
		4,
		6,
		12
	].map((e) => e * Te),
	...[
		1,
		2,
		5,
		7,
		14
	].map((e) => e * N),
	...[
		1,
		2,
		4,
		6
	].map((e) => e * P),
	...[
		1,
		2,
		5,
		10
	].map((e) => e * Ee)
], F = {
	time: 0,
	day: 1,
	month: 2,
	year: 3
};
function ke(e) {
	let t = (t) => Math.abs(Math.log(t / e));
	return Oe.reduce((e, n) => t(n) < t(e) ? n : e);
}
function Ae(e, t, n) {
	let r = [];
	for (let i = Math.ceil(e / n) * n; i <= t; i += n) r.push(i);
	return r;
}
function je(e, t, n, r) {
	let i = new Date(Date.UTC(n, t + 1, 0)).getUTCDate(), a = [];
	for (let t = 0; t < i - r / 2; t += r) a.push(e + t * N);
	return a;
}
function Me(e, t, n) {
	if (n < N) return Ae(e, t, n);
	let r = [], i = /* @__PURE__ */ new Date(e * 1e3), a = i.getUTCFullYear();
	for (let e = i.getUTCMonth();; e += 1) {
		let i = Date.UTC(a, e, 1) / 1e3;
		if (i > t) return r;
		n < P ? r.push(...je(i, e, a, n / N)) : (a * 12 + e) % (n / P) === 0 && r.push(i);
	}
}
function Ne(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return e % N === 0 ? t.getUTCDate() === 1 ? t.getUTCMonth() === 0 ? F.year : F.month : F.day : F.time;
}
function Pe({ times: e, barSeconds: t, skipWeekends: n }, r) {
	let i = e.length - 1, a = e[i] ?? 0;
	if (r > a) return i + Math.ceil(xe(a, r, t, n));
	let o = 0, s = i;
	for (; o < s;) {
		let t = Math.floor((o + s) / 2);
		(e[t] ?? 0) < r ? o = t + 1 : s = t;
	}
	return o;
}
function Fe(e) {
	let { times: t, barSeconds: n, skipWeekends: r, months: i, timeZone: a } = e, o = t.length - 1, s = t[o], c = Math.max(0, Math.ceil(e.from)), l = Math.floor(e.to);
	if (s === void 0 || l < c) return [];
	let u = (e) => t[e] ?? M(s, e - o, n, r), d = (e.to - e.from) * n * (r ? 1.4 : 1), f = ke(Math.max(n, d / Math.max(1, Math.min(De, e.fits)))), p = x(u(c), a), m = x(u(l), a), h = p - u(c), g = /* @__PURE__ */ new Map();
	return Me(p, m, f).forEach((t) => {
		if (t < p || t > m) return;
		let n = t - h, r = Pe(e, t - (x(n, a) - n)), o = Ne(t), s = g.get(r);
		if (r > l || s && s.rank >= o) return;
		let c = S(u(r), a), d = /* @__PURE__ */ new Date(t * 1e3), f = [
			c.slice(11, 16),
			String(Number(c.slice(8, 10))),
			i[d.getUTCMonth()] ?? c.slice(0, 7),
			String(d.getUTCFullYear())
		][o];
		g.set(r, {
			logical: r,
			rank: o,
			text: f ?? ""
		});
	}), [...g.values()].sort((e, t) => e.logical - t.logical);
}
var Ie = (e) => [
	e.timeZone,
	e.times.length,
	e.times[0],
	e.times.at(-1),
	Math.ceil(e.from),
	Math.floor(e.to),
	Math.round(e.to - e.from),
	e.barSeconds,
	e.skipWeekends,
	e.months[0],
	e.fits
].join(), Le = 60, Re = 8, ze = 6, Be = class {
	params = null;
	state = {
		times: [],
		barSeconds: 3600,
		skipWeekends: !1,
		timeZone: "UTC",
		months: [],
		grid: {
			visible: !1,
			dash: "solid"
		},
		gridColor: "transparent"
	};
	key = "";
	ticks = [];
	views = [{
		zOrder: () => "normal",
		renderer: () => ({ draw: (e) => e.useMediaCoordinateSpace(({ context: e, mediaSize: t }) => this.drawLabels(e, t.width)) })
	}];
	gridViews = [{
		zOrder: () => "bottom",
		renderer: () => ({ draw: (e) => e.useMediaCoordinateSpace(({ context: e, mediaSize: t }) => this.drawGrid(e, t.width, t.height)) })
	}];
	panes = /* @__PURE__ */ new WeakSet();
	attached(e) {
		this.params = e;
	}
	detached() {
		this.params = null;
	}
	update(e) {
		this.state = {
			...this.state,
			...e
		}, this.params?.requestUpdate();
	}
	addGrid(e) {
		e.panes().forEach((e) => {
			this.panes.has(e) || (this.panes.add(e), e.attachPrimitive({ paneViews: () => this.gridViews }));
		});
	}
	timeAxisPaneViews() {
		return this.views;
	}
	visible(e) {
		let t = this.params?.chart.timeScale(), n = t?.getVisibleLogicalRange();
		if (!t || !n) return [];
		let r = {
			...this.state,
			from: n.from,
			to: n.to,
			fits: Math.floor(e / Le)
		}, i = Ie(r);
		i !== this.key && (this.key = i, this.ticks = Fe(r));
		let a = this.state.times.length - 1, o = t.timeToCoordinate(C(this.state.times[a] ?? 0));
		if (o === null) return [];
		let { barSpacing: s } = t.options();
		return this.ticks.map((e) => ({
			tick: e,
			x: o + (e.logical - a) * s
		}));
	}
	drawLabels(e, t) {
		let { chart: n } = this.params ?? {};
		if (!n) return;
		let { fontSize: r, fontFamily: i, textColor: a } = n.options().layout, o = this.visible(t), s = Math.max(...o.map(({ tick: e }) => e.rank));
		e.fillStyle = a, e.textAlign = "center", e.textBaseline = "middle";
		let c = [];
		[...o].sort((e, t) => t.tick.rank - e.tick.rank).forEach(({ x: n, tick: a }) => {
			e.font = `${a.rank === s ? "bold " : ""}${r}px ${i}`;
			let o = e.measureText(a.text).width / 2, l = n - o, u = n + o;
			l < 0 || u > t || c.some((e) => l < e.right + Re && u > e.left - Re) || (c.push({
				left: l,
				right: u
			}), e.fillText(a.text, n, ze + r / 4 + r / 2));
		});
	}
	drawGrid(e, t, n) {
		let { grid: r, gridColor: i } = this.state;
		r.visible && (e.strokeStyle = i, e.lineWidth = 1, e.setLineDash(_e(r.dash, 1)), e.beginPath(), this.visible(t).forEach(({ x: t }) => {
			e.moveTo(Math.round(t) + .5, 0), e.lineTo(Math.round(t) + .5, n);
		}), e.stroke(), e.setLineDash([]));
	}
}, Ve = " ", He = (e, t) => ` ${e.toFixed(t)} `;
function Ue(e) {
	return {
		type: "custom",
		minMove: 10 ** -e,
		formatter: (t) => He(t, e)
	};
}
var We = 1e4;
function Ge({ from: e, to: t }, n, r) {
	if (!r) {
		let r = (e + t) / 2, i = (t - e) / 2 * n;
		return {
			from: r - i,
			to: r + i
		};
	}
	let i = Math.max(e, t / We), a = Math.sqrt(i * t), o = Math.min(Math.sqrt(t / i) ** n, Math.sqrt(We));
	return {
		from: a / o,
		to: a * o
	};
}
function I(e) {
	return e <= 1 ? 1 : e === 2 ? 2 : e === 3 ? 3 : 4;
}
var Ke = (e) => ({
	length: e.length,
	first: e.length > 1 ? e[0] : void 0,
	last: e.at(-2)
}), qe = (e, t) => e.length === t.length && e.first === t.first && e.last === t.last;
function Je(e, t) {
	let n = (t.open + t.high + t.low + t.close) / 4, r = e ? (e.open + e.close) / 2 : (t.open + t.close) / 2;
	return {
		...t,
		open: r,
		close: n,
		high: Math.max(t.high, r, n),
		low: Math.min(t.low, r, n)
	};
}
var L = (e) => typeof e == "number" ? e : null;
function Ye(e) {
	return e.length === 0 ? 0 : e.reduce((e, t) => e + t.close, 0) / e.length;
}
function Xe(e, t, n, r = !1) {
	let i = e.at(-1), a = e[0];
	return t === void 0 || !i || !a ? null : t < 0 ? a.time : M(i.time, Math.round(t - (e.length - 1)), n, r);
}
function Ze(e, t) {
	let n = e[0];
	return {
		tail: n !== void 0 && t[0]?.time === n.time && (t.length === e.length || t.length === e.length + 1),
		prepend: e.length > 0 && t.length > e.length && t.at(-1)?.time === e.at(-1)?.time
	};
}
// src/primitives/barCountdown.ts
var Qe = 60, R = 3600, z = 24 * R, $e = 5, et = (e) => e.replace(/\d/g, "0"), B = (e) => String(e).padStart(2, "0");
function V(e) {
	let t = Math.max(0, Math.floor(e));
	if (t >= z) return `${Math.floor(t / z)}d ${B(Math.floor(t % z / R))}h`;
	let n = Math.floor(t / R), r = `${B(Math.floor(t % R / Qe))}:${B(t % Qe)}`;
	return n > 0 ? `${B(n)}:${r}` : r;
}
function H(e) {
	let t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(e), n = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(e), [r, i, a] = t ? t.slice(1, 4).map((e) => Number.parseInt(e, 16)) : n?.slice(1, 4).map(Number) ?? [
		0,
		0,
		0
	];
	return .199 * (r ?? 0) + .687 * (i ?? 0) + .114 * (a ?? 0) > 160 ? "#000000" : "#ffffff";
}
var tt = class {
	params = null;
	timer = 0;
	state = {
		visible: !0,
		last: null,
		barSeconds: 3600,
		up: "#089981",
		down: "#f23645",
		fixed: ""
	};
	view = {
		zOrder: () => "normal",
		renderer: () => ({ draw: (e) => this.draw(e) })
	};
	spacers = [{
		coordinate: () => 0,
		text: () => {
			let e = this.secondsLeft();
			return e === null ? "" : " " + et(V(e));
		},
		textColor: () => "transparent",
		backColor: () => "transparent",
		visible: () => !1,
		tickVisible: () => !1
	}];
	attached(e) {
		this.params = e, this.timer = window.setInterval(() => {
			this.state.visible && this.state.last && e.requestUpdate();
		}, 1e3);
	}
	detached() {
		window.clearInterval(this.timer), this.params = null;
	}
	update(e) {
		this.state = {
			...this.state,
			...e
		}, this.params?.requestUpdate();
	}
	priceAxisPaneViews() {
		return [this.view];
	}
	priceAxisViews() {
		return this.spacers;
	}
	secondsLeft() {
		let { visible: e, last: t, barSeconds: n } = this.state;
		if (!e || !t) return null;
		let r = Ce(t.time, n) - Date.now() / 1e3;
		return r < -60 ? null : r;
	}
	draw(e) {
		let { last: t } = this.state, n = this.params, r = this.secondsLeft();
		if (!t || !n || r === null) return;
		let { series: i, chart: a } = n, o = i.priceToCoordinate(t.close);
		if (o === null) return;
		let s = this.state.fixed || (t.close >= t.open ? this.state.up : this.state.down), { fontSize: c, fontFamily: l } = a.options().layout, u = c / 12 * 5, d = c + 2 * (c / 12 * 2.5), f = i.priceFormatter().format(t.close), p = V(r);
		e.useBitmapCoordinateSpace((e) => {
			let { context: t } = e;
			t.font = `${c}px ${l}`;
			let n = this.measureBox(e, {
				y: o,
				text: p,
				priceText: f,
				padding: u,
				labelHeight: d
			});
			this.paintBox(e, n, s), this.paintText(e, n, p, u, s, c, l);
		});
	}
	measureBox({ context: e, horizontalPixelRatio: t, verticalPixelRatio: n }, r) {
		let { y: i, text: a, padding: o, labelHeight: s } = r, c = Math.ceil(e.measureText(r.priceText.replace(/[2-9]/g, "0")).width), l = Math.ceil(e.measureText(et(a)).width), u = e.measureText(" ").width, d = (e) => Math.round((1 + o * 2 + e + $e) * t), f = d(c), p = Math.max(1, Math.floor(n)), m = Math.round(s * n);
		m % 2 != p % 2 && (m += 1);
		let h = Math.round(i * n) - Math.floor(n * .5);
		return {
			width: Math.max(f, d(u + l)),
			priceWidth: f,
			height: m,
			indent: u,
			top: Math.floor(h + p / 2 - m / 2) + m
		};
	}
	paintBox({ context: e, horizontalPixelRatio: t }, { width: n, priceWidth: r, height: i, top: a }, o) {
		let s = 2 * t;
		e.fillStyle = o, e.beginPath(), e.roundRect(0, a - s, n, i + s, [
			0,
			0,
			s,
			s
		]), e.fill(), n > r && (e.beginPath(), e.roundRect(r - s, a - i, n - r + s, i, [
			0,
			s,
			0,
			0
		]), e.fill());
	}
	paintText({ context: e, horizontalPixelRatio: t, verticalPixelRatio: n }, { height: r, indent: i, top: a }, o, s, c, l, u) {
		e.font = `${l * n}px ${u}`, e.fillStyle = H(c), e.globalAlpha = .75, e.textAlign = "left", e.textBaseline = "middle";
		let d = e.measureText(o), f = ((d.actualBoundingBoxAscent || 0) - (d.actualBoundingBoxDescent || 0)) / 2;
		e.fillText(o, ($e + s + i) * t, a + r / 2 + f);
	}
}, nt = class {
	params = null;
	point = null;
	background = "#4c525e";
	views = [{
		coordinate: () => this.coordinate() ?? 0,
		text: () => this.point?.text ?? "",
		textColor: () => H(this.background),
		backColor: () => this.background,
		visible: () => this.coordinate() !== null
	}];
	attached(e) {
		this.params = e;
	}
	detached() {
		this.params = null;
	}
	setBackground(e) {
		this.background = e, this.params?.requestUpdate();
	}
	setPoint(e) {
		let t = this.point;
		(t?.last !== e?.last || t?.bars !== e?.bars || t?.text !== e?.text) && (this.point = e, this.params?.requestUpdate());
	}
	timeAxisViews() {
		return this.views;
	}
	coordinate() {
		let e = this.params?.chart.timeScale();
		if (!e || !this.point) return null;
		let t = e.timeToCoordinate(C(this.point.last));
		return t === null ? null : t + this.point.bars * e.options().barSpacing;
	}
};
// src/primitives/highLow.ts
function rt(e, t) {
	if (!t) return e;
	let n = Math.max(0, Math.floor(t.from)), r = Math.min(e.length - 1, Math.ceil(t.to));
	return r < n ? [] : e.slice(n, r + 1);
}
function it(e) {
	if (e.length === 0) return null;
	let t = -1e400, n = 1e400;
	for (let r of e) t = Math.max(t, r.high), n = Math.min(n, r.low);
	return {
		high: t,
		low: n
	};
}
var at = class {
	series;
	lines = null;
	visible = !0;
	color = "#2962ff";
	lineWidth = 1;
	lineStyle = s.Dotted;
	titles = {
		high: "High",
		low: "Low"
	};
	levels = null;
	candles = [];
	range = null;
	mode = "visible";
	params = null;
	titleView = {
		zOrder: () => "normal",
		renderer: () => ({ draw: (e) => this.drawTitles(e) })
	};
	constructor(e) {
		this.series = e;
	}
	attached(e) {
		this.params = e;
	}
	detached() {
		this.params = null;
	}
	paneViews() {
		return [this.titleView];
	}
	drawTitles(e) {
		let t = this.visible ? this.levels : null, n = this.params;
		if (!t || !n) return;
		let { fontSize: r, fontFamily: i } = n.chart.options().layout, a = r / 12 * 5, o = r + 2 * (r / 12 * 2.5);
		e.useMediaCoordinateSpace(({ context: e, mediaSize: n }) => {
			e.font = `${r}px ${i}`, e.textBaseline = "middle", [[t.high, this.titles.high], [t.low, this.titles.low]].forEach(([t, r]) => {
				let i = this.series.priceToCoordinate(t);
				if (i === null) return;
				let s = Math.ceil(e.measureText(r).width) + a * 2, c = n.width - s;
				e.fillStyle = this.color, e.beginPath(), e.roundRect(c, i - o / 2, s, o, 2), e.fill(), e.fillStyle = se(this.color), e.fillText(r, c + a, i);
			});
		});
	}
	update(e) {
		this.candles = e, this.measure();
	}
	setRange(e) {
		this.range = e, this.mode === "visible" && this.measure();
	}
	setMode(e) {
		e !== this.mode && (this.mode = e, this.measure());
	}
	measure() {
		let e = it(this.mode === "visible" ? rt(this.candles, this.range) : this.candles);
		(e?.high !== this.levels?.high || e?.low !== this.levels?.low || e === null != (this.levels === null)) && (this.levels = e, this.render());
	}
	setVisible(e) {
		this.visible = e, this.render();
	}
	setColor(e) {
		this.color = e, this.render();
	}
	setLine(e, t) {
		this.lineWidth = e, this.lineStyle = t, this.render();
	}
	setTitles(e, t) {
		this.titles = {
			high: e,
			low: t
		}, this.render();
	}
	render() {
		let e = this.visible ? this.levels : null;
		if (!e) {
			this.remove();
			return;
		}
		this.params?.requestUpdate();
		let t = (e) => ({
			price: e,
			color: this.color,
			lineWidth: this.lineWidth,
			lineStyle: this.lineStyle,
			axisLabelVisible: !0
		});
		this.lines ? (this.lines.high.applyOptions(t(e.high)), this.lines.low.applyOptions(t(e.low))) : this.lines = {
			high: this.series.createPriceLine(t(e.high)),
			low: this.series.createPriceLine(t(e.low))
		};
	}
	remove() {
		this.params?.requestUpdate(), this.lines &&= (this.series.removePriceLine(this.lines.high), this.series.removePriceLine(this.lines.low), null);
	}
}, ot = 5;
function st(e) {
	let t = [...e].sort((e, t) => e - t), n = t.slice(1).map((e, n) => e - (t[n] ?? e)).filter((e) => e > 0);
	if (n.length === 0) return [];
	let r = Math.min(...n), i = 10 ** (Math.floor(Math.log10(r) + 1e-6) + 1);
	return e.filter((e) => Math.abs(e / i - Math.round(e / i)) < 1e-6);
}
var ct = class {
	params = null;
	prices = [];
	precision = 2;
	views = [{
		zOrder: () => "normal",
		renderer: () => ({ draw: (e) => e.useMediaCoordinateSpace(({ context: e }) => this.draw(e)) })
	}];
	attached(e) {
		this.params = e;
	}
	detached() {
		this.params = null;
	}
	priceAxisPaneViews() {
		return this.views;
	}
	format(e) {
		return this.precision = e, {
			...Ue(e),
			tickmarksFormatter: (t) => {
				this.prices = this.showsPrices() ? st(t) : [];
				let n = new Set(this.prices);
				return t.map((t) => n.has(t) ? "" : He(t, e));
			}
		};
	}
	showsPrices() {
		let e = this.params?.series.priceScale().options().mode;
		return e === l.Normal || e === l.Logarithmic;
	}
	draw(e) {
		let t = this.params;
		if (!t || !this.showsPrices()) return;
		let { fontSize: n, fontFamily: r, textColor: i } = t.chart.options().layout;
		e.font = `${n}px ${r}`;
		let a = e.measureText(" ").width;
		e.font = `bold ${n}px ${r}`, e.fillStyle = t.series.priceScale().options().textColor ?? i, e.textAlign = "left", e.textBaseline = "middle";
		let o = Math.round(ot + n / 12 * ot);
		this.prices.forEach((n) => {
			let r = t.series.priceToCoordinate(n);
			if (r === null) return;
			let i = n.toFixed(this.precision), s = e.measureText(i), c = (s.actualBoundingBoxAscent - s.actualBoundingBoxDescent) / 2;
			e.fillText(i, o + a, r + c);
		});
	}
}, lt = 20, ut = ({ from: e, to: t }, n) => {
	let r = (e) => Math.log10(e + 10 ** -n) + n;
	return {
		from: r(e),
		to: r(t)
	};
};
function dt(e, t) {
	e.setVisibleRange(ut(t, lt));
	let n = e.getVisibleRange();
	if (!n) return;
	let r = Math.round(Math.log10(n.to / t.to));
	e.setVisibleRange(ut(t, lt - r));
}
var ft = class {
	last = null;
	zoom(e, t) {
		let { mode: n } = e.options(), r = e.getVisibleRange();
		if (!r || (n === l.Normal && e.setVisibleRange(Ge(r, t, !1)), n !== l.Logarithmic)) return;
		let i = Ge(this.last?.reported.from === r.from && this.last.reported.to === r.to && this.last ? this.last.exact : r, t, !0);
		dt(e, i);
		let a = e.getVisibleRange();
		this.last = a && {
			exact: i,
			reported: a
		};
	}
}, pt = [
	[
		"bars",
		"candles",
		"hollow"
	],
	[
		"line",
		"lineMarkers",
		"step"
	],
	["area", "baseline"],
	["columns"],
	["heikinAshi"],
	["footprint"]
], mt = pt.flat(), ht = (e) => mt.some((t) => t === e);
function gt(e) {
	let t = [];
	return e.forEach((e, n) => {
		let r = t[n - 1], i = (e.open + e.high + e.low + e.close) / 4, a = r ? (r.open + r.close) / 2 : (e.open + e.close) / 2;
		t.push({
			...e,
			open: a,
			close: i,
			high: Math.max(e.high, a, i),
			low: Math.min(e.low, a, i)
		});
	}), t;
}
// src/math/logicalPosition.ts
var U = (e) => e;
function _t(e, t) {
	let n = e.logicalToCoordinate(U(t)), r = e.logicalToCoordinate(U(t + 1));
	return n === null || r === null ? null : r - n;
}
function vt(e, t) {
	let n = Math.floor(t), r = e.logicalToCoordinate(U(n)), i = _t(e, n);
	return r === null || i === null ? null : r + (t - n) * i;
}
function yt(e, t) {
	let n = e.coordinateToLogical(t);
	if (n === null) return null;
	let r = e.logicalToCoordinate(U(n)), i = _t(e, n);
	return r === null || !i ? null : n + (t - r) / i;
}
// src/math/crosshairBus.ts
function bt() {
	let e = /* @__PURE__ */ new Set();
	return {
		publish: (t, n) => e.forEach((e) => e(t, n)),
		subscribe(t) {
			return e.add(t), () => e.delete(t);
		}
	};
}
// src/wheelZoom.ts
var xt = .002, St = .0015, Ct = 100, wt = 5, Tt = .9, Et = 33, Dt = 400, Ot = 30, kt = .01;
function At(e, t) {
	return t === 1 ? e * Et : t === 2 ? e * Dt : e;
}
function jt(e) {
	return e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? "pan" : e.metaKey || e.ctrlKey ? "zoom-cursor" : "zoom-last";
}
function Mt(e, t) {
	return (n) => e + Math.max(t, Tt * n) + .5;
}
function Nt(e, t, n) {
	let r = e, i = t;
	for (let e = 0; e < Ot; e += 1) {
		let e = (r + i) / 2;
		n(e) ? r = e : i = e;
	}
	return r;
}
function Pt(e, t, n, r, i = 5) {
	let a = e.to - e.from;
	if (!(a > 0) || !Number.isFinite(t)) return e;
	let o = Math.min(e.to, Math.max(e.from, t)), s = (o - e.from) / a, c = a * Math.exp(n * xt);
	c = Math.max(c, Math.min(a, i));
	let l = Math.min(r.min, e.from);
	s > 0 && (c = Math.min(c, (o - l) / s));
	let u = (t) => o + (1 - s) * t <= Math.max(r.maxRight(t), e.to) + kt;
	c > a && !u(c) && (c = Nt(a, c, u));
	let d = o - s * c;
	return {
		from: d,
		to: d + c
	};
}
function Ft(e, t) {
	let n = t(e.to - e.from), r = e.to - n;
	return r <= kt ? e : {
		from: e.from - r,
		to: n
	};
}
function It(e, t, n) {
	return e.to - (n - 1 - t) * (e.to - e.from) / n;
}
// src/time/weekends.ts
var Lt = 86400, Rt = 4;
function W(e) {
	let t = (Math.floor(e / Lt) + Rt) % 7;
	return t === 0 || t === 6;
}
function zt(e, t, n) {
	if (!k(t)) return [];
	let r = t < Lt ? he(n) : (e) => e, i = [];
	return e.forEach((e, t) => {
		if (!W(r(e))) return;
		let n = i.at(-1);
		n && n[1] === t - 1 ? n[1] = t : i.push([t, t]);
	}), i;
}
function Bt(e, t) {
	return k(t) ? e.filter((e) => !W(e.time)) : e;
}
function Vt(e, t, n) {
	let r = e[t], i = e[n];
	return r === void 0 || i === void 0 ? [] : [{
		before: e[t - 1],
		first: r,
		last: i,
		after: e[n + 1]
	}];
}
var Ht = class {
	params = null;
	spans = [];
	color = "rgba(41, 98, 255, 0.08)";
	visible = !1;
	paneView = {
		zOrder: () => "bottom",
		renderer: () => ({ draw: (e) => e.useMediaCoordinateSpace(({ context: e, mediaSize: t }) => this.draw(e, t.height)) })
	};
	attached(e) {
		this.params = e;
	}
	detached() {
		this.params = null;
	}
	update(e) {
		e.color !== void 0 && (this.color = e.color), e.visible !== void 0 && (this.visible = e.visible), this.params?.requestUpdate();
	}
	setTimes(e, t, n) {
		let r = zt(e, t, n);
		this.spans = r.flatMap(([t, n]) => Vt(e, t, n)), this.params?.requestUpdate();
	}
	paneViews() {
		return this.visible ? [this.paneView] : [];
	}
	draw(e, t) {
		let n = this.params?.chart.timeScale();
		if (!n) return;
		let r = n.options().barSpacing / 2, i = (e) => e === void 0 ? null : n.timeToCoordinate(C(e));
		e.fillStyle = this.color, this.spans.forEach((n) => {
			let a = i(n.first), o = i(n.last);
			if (a === null || o === null) return;
			let s = i(n.before), c = i(n.after), l = s === null ? a - r : (s + a) / 2, u = c === null ? o + r : (o + c) / 2;
			e.fillRect(Math.round(l), 0, Math.round(u) - Math.round(l), t);
		});
	}
}, Ut = 86400;
function Wt(e) {
	return e < Ut;
}
function Gt(e, t, n, r = !1) {
	if (!Wt(t)) return [];
	let i = he(n), a = e.map(i), o = (e) => Math.floor(e / Ut);
	return a.flatMap((e, t) => {
		let n = a[t - 1];
		return n !== void 0 && o(n) !== o(e) && !(r && W(e)) ? [t] : [];
	});
}
var Kt = class {
	params = null;
	pairs = [];
	color = "#888888";
	visible = !1;
	dash = "dashed";
	width = 1;
	paneView = {
		zOrder: () => "bottom",
		renderer: () => ({ draw: (e) => e.useMediaCoordinateSpace(({ context: e, mediaSize: t }) => this.draw(e, t.height)) })
	};
	attached(e) {
		this.params = e;
	}
	detached() {
		this.params = null;
	}
	update(e) {
		e.color !== void 0 && (this.color = e.color), e.width !== void 0 && (this.width = e.width), e.dash !== void 0 && (this.dash = e.dash), e.visible !== void 0 && (this.visible = e.visible), this.params?.requestUpdate();
	}
	setBreaks(e, t, n, r) {
		this.pairs = Gt(e, t, n, r).flatMap((t) => {
			let n = e[t - 1], r = e[t];
			return n === void 0 || r === void 0 ? [] : [[n, r]];
		}), this.params?.requestUpdate();
	}
	paneViews() {
		return this.visible ? [this.paneView] : [];
	}
	draw(e, t) {
		let n = this.params?.chart.timeScale();
		n && (e.strokeStyle = this.color, e.lineWidth = this.width, e.setLineDash(_e(this.dash, this.width)), e.lineCap = "round", this.pairs.forEach(([r, i]) => {
			let a = n.timeToCoordinate(C(r)), o = n.timeToCoordinate(C(i));
			if (a === null || o === null) return;
			let s = (a + o) / 2;
			e.beginPath(), e.moveTo(Math.round(s) + .5, 0), e.lineTo(Math.round(s) + .5, t), e.stroke();
		}));
	}
};
// src/core/candleUpdates.ts
function qt(e, t) {
	let { tail: n, prepend: r } = Ze(e, t);
	return n ? t.length === e.length ? "tick" : "append" : r ? "prepend" : "reset";
}
// src/core/priceSeries.ts
var G = {
	solid: s.Solid,
	dashed: s.Dashed,
	dotted: s.Dotted
}, Jt = /* @__PURE__ */ new Set([
	"line",
	"step",
	"lineMarkers",
	"area",
	"baseline"
]), Yt = (e) => e === "candles" || e === "hollow" || e === "footprint", K = (e) => ({
	time: C(e.time),
	open: e.open,
	high: e.high,
	low: e.low,
	close: e.close
}), q = (e, t) => ({
	time: C(e.time),
	value: e.volume,
	color: e.close >= e.open ? t.volumeUp : t.volumeDown
});
function Xt(e, t, n) {
	let r = {
		time: C(e.time),
		value: e.close
	};
	if (t !== "columns") return r;
	let i = e.close >= e.open ? n.up : n.down;
	return {
		...r,
		color: v(i, 60)
	};
}
function Zt(e, t, n) {
	return e === "heikinAshi" ? gt(t).map(K) : e === "bars" ? t.map(K) : t.map((t) => Xt(t, e, n));
}
var Qt = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t,
	borderUpColor: e,
	borderDownColor: t,
	wickUpColor: e,
	wickDownColor: t
}), $t = ({ up: e, down: t }) => ({
	topLineColor: e,
	topFillColor1: v(e, 28),
	topFillColor2: v(e, 4),
	bottomLineColor: t,
	bottomFillColor1: v(t, 4),
	bottomFillColor2: v(t, 28)
}), en = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t
}), tn = ({ line: e }) => ({
	lineColor: e,
	topColor: v(e, 28),
	bottomColor: v(e, 2)
}), nn = ({ line: e }) => ({ color: e });
function J(e, t) {
	return (n, r) => n.addSeries(o, {
		...nn(r),
		lineType: e,
		pointMarkersVisible: t
	}, 0);
}
var rn = {
	bars: (e, n) => e.addSeries(t, {
		...en(n),
		thinBars: !1
	}, 0),
	heikinAshi: (e, t) => e.addSeries(r, Qt(t), 0),
	area: (t, n) => t.addSeries(e, tn(n), 0),
	baseline: (e, t, r) => e.addSeries(n, {
		baseValue: {
			type: "price",
			price: Ye(r)
		},
		...$t(t)
	}, 0),
	columns: (e) => e.addSeries(a, {}, 0),
	line: J(c.Simple, !1),
	lineMarkers: J(c.Simple, !0),
	step: J(c.WithSteps, !1)
};
function an(e, t, n, r) {
	return (rn[t] ?? J(c.Simple, !1))(e, n, r);
}
var on = {
	bars: en,
	heikinAshi: Qt,
	area: tn,
	baseline: $t,
	columns: () => ({})
};
function sn(e, t, n, r) {
	let i = (on[t] ?? nn)(n);
	e.applyOptions(i), t === "columns" && e.setData(Zt(t, r, n));
}
var cn = class {
	bars = Ke([]);
	previous;
	next(e, t) {
		let n = Ke(e);
		return qe(n, this.bars) || (this.bars = n, this.previous = gt(e.slice(0, -1)).at(-1)), Je(this.previous, t);
	}
};
function ln(e, t, n, r, i) {
	let a = n.at(-1);
	a && (t === "heikinAshi" ? e.update(K(i.next(n, a))) : t === "bars" ? e.update(K(a)) : e.update(Xt(a, t, r)));
}
function un(e, t, n, r = !0) {
	let i = !Yt(e) || !r, a = e === "hollow" || t.hollow, o = (e) => i ? "transparent" : e;
	return {
		upColor: a ? "transparent" : o(n.up),
		downColor: t.hollow ? "transparent" : o(n.down),
		borderUpColor: o(n.up),
		borderDownColor: o(n.down),
		wickUpColor: o(n.up),
		wickDownColor: o(n.down),
		borderVisible: a || t.borders,
		wickVisible: t.wicks
	};
}
function dn(e, t) {
	return {
		priceLineVisible: e.lastPriceLine,
		priceLineWidth: I(e.lastPriceLineWidth),
		priceLineStyle: G[e.lastPriceLineDash],
		lastValueVisible: e.lastPriceLabel,
		priceLineColor: t
	};
}
function fn(e, t) {
	return Jt.has(e) ? {
		lineWidth: I(t.lineChartWidth),
		lineStyle: G[t.lineChartDash]
	} : {};
}
// src/core/corePrimitives.ts
var pn = (e, t) => v(e.weekend, t.weekendOpacity), mn = (e, t) => !e && k(t);
function hn({ candles: e, timeframeSeconds: t, timeZone: n, skipWeekends: r }) {
	let i = e.map((e) => e.time), a = {
		times: i,
		barSeconds: t,
		timeZone: n,
		skipWeekends: r
	};
	return {
		labels: a,
		breaks: a,
		shaded: r ? [] : i
	};
}
var gn = class {
	series;
	weekends = new Ht();
	sessionBreaks = new Kt();
	timeLabels = new Be();
	futureTime = new nt();
	highLow;
	countdown = new tt();
	constructor(e) {
		this.series = e, this.highLow = new at(e);
	}
	attach(e) {
		this.all().forEach((e) => this.series.attachPrimitive(e)), this.addGrid(e);
	}
	detach() {
		this.all().forEach((e) => this.series.detachPrimitive(e));
	}
	addGrid(e) {
		this.timeLabels.addGrid(e);
	}
	setCandles(e) {
		this.highLow.update(e), this.countdown.update({ last: e.at(-1) ?? null });
	}
	setClock(e) {
		let { labels: t, breaks: n, shaded: r } = hn(e);
		this.timeLabels.update(t), this.countdown.update({ barSeconds: e.timeframeSeconds }), this.sessionBreaks.setBreaks(n.times, n.barSeconds, n.timeZone, n.skipWeekends), this.weekends.setTimes(r, e.timeframeSeconds, e.timeZone);
	}
	setRange(e) {
		this.highLow.setRange(e);
	}
	setFuturePoint(e) {
		this.futureTime.setPoint(e);
	}
	applyPalette(e, t, n) {
		this.sessionBreaks.update({ color: e.sessionBreak }), this.futureTime.setBackground(e.crosshairLabel), this.timeLabels.update({ gridColor: e.grid }), this.weekends.update({ color: pn(e, n) }), this.highLow.setColor(n.highLowColor ?? e.highLow), this.countdown.update({
			up: t.up,
			down: t.down,
			fixed: e.lastPriceLine
		});
	}
	applyDisplay(e, t) {
		this.highLow.setMode(e.highLowRange), this.highLow.setLine(I(e.highLowWidth), G[e.highLowDash]), this.highLow.setColor(e.highLowColor ?? t.highLow), this.weekends.update({
			visible: e.weekends,
			color: pn(t, e)
		}), this.timeLabels.update({ grid: {
			visible: e.gridVertical,
			dash: e.gridDash
		} }), this.sessionBreaks.update({
			visible: e.sessionBreaks,
			dash: e.sessionBreakDash,
			width: e.sessionBreakWidth
		});
	}
	applyExtras(e, t, n = !0) {
		this.highLow.setVisible(e.highLow && t.highLow && n), this.countdown.update({ visible: e.barCountdown && e.lastPriceLabel && t.barCountdown && n });
	}
	applyTexts(e) {
		this.highLow.setTitles(e.high, e.low), this.timeLabels.update({ months: e.months });
	}
	all() {
		return [
			this.weekends,
			this.sessionBreaks,
			this.timeLabels,
			this.futureTime,
			this.highLow,
			this.countdown
		];
	}
};
// src/core/markers.ts
function _n(e) {
	return [...e].sort((e, t) => e.time - t.time).map((e) => ({
		...e,
		time: C(e.time)
	}));
}
// src/core/chartOptions.ts
var vn = 86400, yn = {
	normal: l.Normal,
	log: l.Logarithmic,
	percent: l.Percentage
}, Y = 1.5;
function bn(e) {
	let t = {
		width: I(e.crosshairWidth),
		style: G[e.crosshairDash],
		visible: e.crosshair,
		labelVisible: e.crosshair
	};
	return {
		layout: { fontSize: e.fontSize },
		grid: {
			vertLines: { visible: !1 },
			horzLines: {
				visible: e.gridHorizontal,
				style: G[e.gridDash]
			}
		},
		crosshair: {
			mode: e.crosshairMagnet ? i.Magnet : i.Normal,
			vertLine: t,
			horzLine: t
		}
	};
}
function xn(e) {
	let t = {
		color: e.crosshair,
		labelBackgroundColor: e.crosshairLabel
	};
	return {
		layout: {
			background: { color: e.background },
			textColor: e.text,
			panes: { separatorColor: e.border }
		},
		grid: { horzLines: { color: e.grid } },
		crosshair: {
			vertLine: t,
			horzLine: t
		},
		rightPriceScale: { borderColor: e.border },
		timeScale: { borderColor: e.border }
	};
}
var Sn = (e, t) => (/* @__PURE__ */ new Date(x(e, t) * 1e3)).getUTCDay();
function Cn(e, t) {
	let { weekdays: n, timeZone: r, timeframeSeconds: i } = t;
	return `${n[Sn(e, r)] ?? ""} ${(i < vn ? S : ge)(e, r)}`.trim();
}
// src/core/extensions.ts
var X = class {
	items = [];
	add(e) {
		let t = { handler: e };
		return this.items = [...this.items, t], () => {
			this.items = this.items.filter((e) => e !== t);
		};
	}
	emit(...e) {
		this.items.forEach(({ handler: t }) => t(...e));
	}
	handled(...e) {
		return this.items.some(({ handler: t }) => t(...e) === !0);
	}
	count() {
		return this.items.length;
	}
	clear() {
		this.items = [];
	}
}, wn = class {
	primitives = /* @__PURE__ */ new Set();
	series = null;
	attach(e) {
		return this.primitives.has(e) || (this.primitives.add(e), this.series?.attachPrimitive(e)), () => {
			this.primitives.delete(e) && this.series?.detachPrimitive(e);
		};
	}
	moveTo(e) {
		if (e === this.series) return;
		let t = this.series;
		this.primitives.forEach((n) => {
			t?.detachPrimitive(n), e.attachPrimitive(n);
		}), this.series = e;
	}
	detachAll() {
		this.primitives.forEach((e) => this.series?.detachPrimitive(e)), this.primitives.clear(), this.series = null;
	}
};
function Tn(e) {
	let t = !1;
	return () => {
		t || (t = !0, e());
	};
}
// src/core/coreChart.ts
var En = () => ({
	down: new X(),
	move: new X(),
	up: new X(),
	click: new X(),
	dblclick: new X()
});
function Z(e, t) {
	let n = 0, r = e.length - 1, i = -1;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2);
		(e[a]?.time ?? 0) <= t ? (i = a, n = a + 1) : r = a - 1;
	}
	return i;
}
function Dn(e, t) {
	let n = e[Z(e, t)];
	return n?.time === t ? n : null;
}
function On(e, t) {
	return u(e, {
		autoSize: !0,
		crosshair: { mode: i.Normal },
		timeScale: {
			tickMarkFormatter: () => "",
			barSpacing: Y,
			rightOffset: t * 6 / Y,
			rightBarStaysOnScroll: !0
		},
		rightPriceScale: { scaleMargins: {
			top: .08,
			bottom: .24
		} }
	});
}
function kn(e, t = {}) {
	return {
		...e,
		...t,
		legend: {
			...e.legend,
			...t.legend
		}
	};
}
// src/core/domEvents.ts
function An(e) {
	let { container: t, pointer: n } = e, r = t.ownerDocument, i = r.defaultView, a = !1, o = !1, s = () => {
		a = !1, o && (o = !1, e.lockInput(!1));
	}, c = (t, r) => n[t].count() > 0 && n[t].handled(e.hit(r)), l = (t) => {
		a = !0, c("down", t) && (o = !0, e.lockInput(!0));
	}, u = (n) => {
		let r = n.target instanceof Node && t.contains(n.target);
		(a || r) && (a = !1, c("up", n), o && e.lockInput(!1), o = !1, e.pointerUp());
	}, d = (t) => {
		e.wheel.handled(t) || e.coreWheel(t);
	}, f = (n) => {
		(t.contains(r.activeElement) || t.matches(":hover")) && e.key.handled(n);
	}, p = [
		Q(t, "pointerdown", l, !0),
		jn(r, "pointerup", u),
		jn(r, "pointercancel", s),
		...i ? [Mn(i, "blur", s)] : [],
		Q(t, "pointermove", (e) => c("move", e)),
		Q(t, "pointerleave", () => e.pointerLeft()),
		Q(t, "click", (e) => c("click", e)),
		Q(t, "dblclick", (e) => c("dblclick", e)),
		jn(r, "keydown", f),
		Q(t, "wheel", d, {
			capture: !0,
			passive: !1
		})
	];
	return {
		stop: () => p.forEach((e) => e()),
		release: s
	};
}
function Q(e, t, n, r) {
	return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
}
function jn(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
function Mn(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
// src/core/priceLayer.ts
var Nn = class {
	chart;
	look;
	onSeriesChange;
	candleSeries;
	typeSeries = null;
	volume = null;
	primitives = new wn();
	roundPrices = new ct();
	roundPricesAttached = !1;
	heikinAshiTail = new cn();
	constructor(e, t, n) {
		this.chart = e, this.look = t, this.onSeriesChange = n, this.candleSeries = e.addSeries(r, {}), this.primitives.moveTo(this.candleSeries);
	}
	priceSeries() {
		return this.typeSeries ?? this.candleSeries;
	}
	volumeSeries() {
		return this.volume;
	}
	attachPrimitive(e) {
		return this.primitives.attach(e);
	}
	colors() {
		let { display: e, palette: t } = this.look();
		return {
			up: e.upColor ?? t.up,
			down: e.downColor ?? t.down,
			line: t.line
		};
	}
	setData() {
		let { candles: e, chartType: t, palette: n } = this.look();
		this.candleSeries.setData(e.map(K)), this.typeSeries?.setData(Zt(t, e, this.colors())), this.volume?.setData(e.map((e) => q(e, n)));
	}
	updateTail() {
		let { candles: e, chartType: t, palette: n } = this.look(), r = e.at(-1);
		r && (this.candleSeries.update(K(r)), this.volume?.update(q(r, n)), this.typeSeries && ln(this.typeSeries, t, e, this.colors(), this.heikinAshiTail));
	}
	applyFormat() {
		let e = this.priceFormat();
		this.candleSeries.applyOptions({ priceFormat: e }), this.typeSeries?.applyOptions({ priceFormat: e });
	}
	rebuild() {
		let e = this.typeSeries, t = this.priceSeries();
		this.typeSeries = this.createTypeSeries(), this.primitives.moveTo(this.priceSeries()), e && this.chart.removeSeries(e), this.applyLook();
		let n = this.priceSeries();
		n !== t && this.onSeriesChange(n);
	}
	applyLook() {
		let { chartType: e, display: t, palette: n, priceVisible: r } = this.look();
		this.candleSeries.applyOptions(un(e, t, this.colors(), r));
		let i = dn(t, n.lastPriceLine);
		this.candleSeries.applyOptions(this.typeSeries || !r ? {
			priceLineVisible: !1,
			lastValueVisible: !1
		} : i), this.typeSeries?.applyOptions({
			...i,
			...fn(e, t),
			visible: r
		});
	}
	sync() {
		this.syncVolume();
		let { roundPrices: e } = this.look();
		e !== this.roundPricesAttached && (this.roundPricesAttached = e, e ? this.candleSeries.attachPrimitive(this.roundPrices) : this.candleSeries.detachPrimitive(this.roundPrices), this.applyFormat());
	}
	applyVolumeMargins() {
		if (!this.volume) return;
		let { display: e } = this.look();
		this.chart.priceScale("volume").applyOptions({ scaleMargins: {
			top: 1 - e.volumeHeight / 100,
			bottom: 0
		} });
	}
	repaint() {
		let { candles: e, chartType: t } = this.look();
		this.typeSeries && sn(this.typeSeries, t, this.colors(), e), this.repaintVolume(), this.applyLook();
	}
	repaintVolume() {
		let { candles: e, palette: t } = this.look();
		this.volume?.setData(e.map((e) => q(e, t)));
	}
	detach() {
		this.primitives.detachAll(), this.roundPricesAttached && this.candleSeries.detachPrimitive(this.roundPrices), this.roundPricesAttached = !1;
	}
	priceFormat() {
		let { precision: e } = this.look();
		return this.roundPricesAttached ? this.roundPrices.format(e) : Ue(e);
	}
	createTypeSeries() {
		let { candles: e, chartType: t } = this.look();
		if (Yt(t)) return null;
		let n = an(this.chart, t, this.colors(), e);
		return n.applyOptions({ priceFormat: this.priceFormat() }), n.setData(Zt(t, e, this.colors())), n;
	}
	syncVolume() {
		let { volume: e, candles: t, palette: n } = this.look();
		e !== (this.volume !== null) && (this.volume ? (this.chart.removeSeries(this.volume), this.volume = null) : (this.volume = this.chart.addSeries(a, {
			priceScaleId: "volume",
			priceFormat: { type: "volume" },
			lastValueVisible: !1,
			priceLineVisible: !1
		}, 0), this.applyVolumeMargins(), this.volume.setData(t.map((e) => q(e, n)))));
	}
}, Pn = {
	volume: !0,
	wheelZoom: !0,
	highLow: !0,
	barCountdown: !0,
	roundPrices: !0,
	watermark: null
}, Fn = {
	mouseWheel: !1,
	pinch: !0,
	axisPressedMouseMove: !0,
	axisDoubleClickReset: !0
}, In = .8, Ln = (e) => ({
	from: e.from - .5,
	to: e.to + .5
}), Rn = (e) => ({
	from: e.from + .5,
	to: e.to - .5
});
function zn(e, { clientX: t, clientY: n }) {
	let r = e.panes().findIndex((e) => {
		let t = e.getHTMLElement()?.getBoundingClientRect();
		return t !== void 0 && n >= t.top && n < t.bottom;
	});
	if (r < 0) return null;
	let i = e.priceScale("right", r);
	return t < e.chartElement().getBoundingClientRect().right - i.width() ? null : i;
}
function Bn(e, t, n) {
	let r = zn(e, n);
	if (!r) return !1;
	let i = Math.max(-100, Math.min(100, n.deltaY));
	return i !== 0 && t.zoom(r, Math.exp(i * St)), !0;
}
function Vn(e, t) {
	let n = e.chartElement(), r = e.timeScale(), i = new ft();
	e.applyOptions({
		handleScale: Fn,
		timeScale: { fixRightEdge: !1 }
	});
	let a = () => Mt(t.lastIndex(), t.rightOffset()), o = null, s = () => o ?? r.getVisibleLogicalRange(), c = (e) => {
		let t = Rn(e);
		o = t, requestAnimationFrame(() => {
			requestAnimationFrame(() => {
				o === t && (o = null);
			});
		}), r.setVisibleLogicalRange({
			from: t.from,
			to: t.to
		});
	}, l = (t, i) => {
		let a = r.width();
		if (!(a > 0)) return null;
		let o = e.priceScale("left").width();
		return It(i, t - n.getBoundingClientRect().left - o, a);
	}, u = (e, t) => {
		let n = At(e.deltaY, e.deltaMode) * In / r.options().barSpacing;
		c(Ft({
			from: t.from + n,
			to: t.to + n
		}, a()));
	}, d = (e) => {
		let n = jt(e);
		if (n === "pan" && e.deltaX !== 0) return !1;
		let r = s(), i = t.lastIndex();
		if (r === null || i < 0 || e.deltaY === 0) return !1;
		let o = Ln(r);
		if (n === "pan") return u(e, o), !0;
		let d = n === "zoom-cursor" ? l(e.clientX, o) ?? i : i, f = At(e.deltaY, e.deltaMode);
		return c(Pt(o, d, f, {
			min: -.5,
			maxRight: a()
		})), !0;
	}, f = (t) => !Bn(e, i, t) && !d(t) ? !1 : (t.preventDefault(), t.stopPropagation(), !0), p = (e) => {
		if (e === null || o !== null || t.lastIndex() < 0) return;
		let n = Ln(e), r = Ft(n, a());
		r.to !== n.to && c(r);
	};
	return r.subscribeVisibleLogicalRangeChange(p), {
		handle: f,
		detach: () => {
			r.unsubscribeVisibleLogicalRangeChange(p), e.applyOptions({ handleScale: { mouseWheel: !0 } });
		}
	};
}
// src/core/TradeChartCore.ts
var Hn = 30, Un = 3, Wn = 56, Gn = "trade-chart", Kn = class {
	container;
	events;
	extensions;
	chart;
	layer;
	candles = [];
	palette;
	display;
	texts;
	timeZone;
	timeframeSeconds;
	precision;
	chartType;
	features;
	core;
	markers;
	priceLines = [];
	watermark;
	wheel = null;
	autoScale = !0;
	latestVisible = null;
	pointerHandlers = En();
	keyHandlers = new X();
	wheelHandlers = new X();
	candleHandlers = new X();
	crosshairHandlers = new X();
	seriesHandlers = new X();
	priceVisible = !0;
	input = {
		stop: () => void 0,
		release: () => void 0
	};
	destroyed = !1;
	constructor(e, t, n = {}) {
		this.container = e, this.events = n, this.palette = t.palette, this.display = {
			...le,
			...t.display
		}, this.texts = kn(ue, t.texts), this.timeZone = t.timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone, this.timeframeSeconds = t.timeframeSeconds, this.precision = t.precision, this.chartType = t.chartType ?? "candles", this.features = {
			...Pn,
			...t.features
		}, this.chart = On(e, this.display.marginRight), this.layer = new Nn(this.chart, () => this.priceLook(), (e) => this.seriesHandlers.emit(e)), this.core = new gn(this.layer.candleSeries), this.markers = d(this.layer.candleSeries, [], { autoScale: !1 }), this.watermark = this.createWatermark(), this.extensions = this.createExtensions(), this.setUp();
	}
	setCandles(e) {
		let t = this.candles, n = qt(t, e);
		this.candles = e, this.core.setCandles(e), n !== "tick" && this.setClock(), n === "tick" || n === "append" ? this.layer.updateTail() : this.replaceData(t.length, n), this.candleHandlers.emit(e, n), this.reportLatestVisible(this.chart.timeScale().getVisibleLogicalRange()), this.emitLatest();
	}
	setPalette(e) {
		JSON.stringify(e) !== JSON.stringify(this.palette) && (this.palette = e, this.applyPalette());
	}
	setDisplay(e) {
		this.display = {
			...this.display,
			...e
		}, "offSessionBars" in e && this.setClock(), this.applyDisplay(), ("upColor" in e || "downColor" in e) && this.applyPalette();
	}
	setTexts(e) {
		this.texts = kn(this.texts, e), this.applyTexts();
	}
	setTimeZone(e) {
		this.timeZone = e, this.setClock(), this.applyLocalization();
	}
	setTimeframe(e) {
		this.timeframeSeconds = e, this.setClock(), this.chart.applyOptions({ timeScale: {
			timeVisible: e < 86400,
			secondsVisible: !1
		} }), this.applyLocalization();
	}
	setPrecision(e) {
		this.precision = e, this.layer.applyFormat();
	}
	setChartType(e) {
		e !== this.chartType && (this.chartType = e, this.layer.rebuild());
	}
	setFeatures(e) {
		this.features = {
			...this.features,
			...e
		}, this.layer.sync(), this.syncWheel(), this.applyExtras(), this.renderWatermark();
	}
	setMarkers(e) {
		this.markers.setMarkers(_n(e));
	}
	setPriceVisible(e) {
		e !== this.priceVisible && (this.priceVisible = e, this.layer.applyLook(), this.applyExtras());
	}
	setPriceLines(e) {
		this.priceLines.forEach((e) => this.layer.candleSeries.removePriceLine(e));
		let t = new Map(e.map((e) => [e.id, e]));
		this.priceLines = [...t.values()].map((e) => this.layer.candleSeries.createPriceLine({
			id: e.id,
			price: e.price,
			color: e.color,
			title: e.title ?? "",
			lineStyle: G[e.dash ?? "dashed"],
			lineWidth: I(e.width ?? 1),
			axisLabelVisible: !0
		}));
	}
	setAutoScale(e) {
		this.chart.priceScale("right").applyOptions({ autoScale: e }), this.reportAutoScale();
	}
	scrollToLatest() {
		this.chart.timeScale().scrollToPosition(this.marginBars(), !1);
	}
	goToTime(e) {
		let t = this.candles.at(-1);
		if (!t) return;
		if (e >= t.time) {
			this.scrollToLatest();
			return;
		}
		let n = Math.max(0, Z(this.candles, e)), r = this.chart.timeScale().getVisibleLogicalRange(), i = r ? (r.to - r.from) / 2 : 50;
		this.chart.timeScale().setVisibleLogicalRange({
			from: n - i,
			to: n + i
		});
	}
	resetView() {
		let e = this.chart.timeScale();
		e.resetTimeScale(), e.applyOptions({ barSpacing: Y }), e.scrollToPosition(this.marginBars(Y), !1), this.setAutoScale(!0);
	}
	showCrosshairAt(e) {
		let t = e === null ? void 0 : this.candles[Z(this.candles, e)];
		t ? this.chart.setCrosshairPosition(t.close, C(t.time), this.layer.candleSeries) : this.chart.clearCrosshairPosition();
	}
	formatCrosshairTime(e, t = this.labelContext()) {
		return Cn(e, t);
	}
	screenshot() {
		return this.chart.takeScreenshot(!0, !1);
	}
	exportColumns() {
		return {
			header: [
				"Time",
				"Open",
				"High",
				"Low",
				"Close",
				"Volume"
			],
			rows: this.candles.map((e) => [
				S(e.time, this.timeZone),
				e.open,
				e.high,
				e.low,
				e.close,
				e.volume
			])
		};
	}
	destroy() {
		this.destroyed || (this.destroyed = !0, this.input.stop(), this.wheel?.detach(), this.wheel = null, this.layer.detach(), this.core.detach(), this.markers.detach(), this.watermark.detach(), [
			...Object.values(this.pointerHandlers),
			this.keyHandlers,
			this.wheelHandlers,
			this.candleHandlers,
			this.crosshairHandlers,
			this.seriesHandlers
		].forEach((e) => e.clear()), this.chart.remove(), this.container.classList.remove(Gn));
	}
	setUp() {
		this.container.classList.add(Gn), this.input = this.listen(), this.core.attach(this.chart), this.layer.sync(), this.applyPalette(), this.applyDisplay(), this.layer.rebuild(), this.applyTexts(), this.setTimeframe(this.timeframeSeconds), this.setTimeZone(this.timeZone), this.syncWheel(), this.chart.subscribeCrosshairMove(this.onCrosshairMove), this.chart.timeScale().subscribeVisibleLogicalRangeChange(this.onRange);
	}
	priceLook() {
		return {
			candles: this.candles,
			chartType: this.chartType,
			display: this.display,
			palette: this.palette,
			precision: this.precision,
			priceVisible: this.priceVisible,
			roundPrices: this.features.roundPrices,
			volume: this.features.volume
		};
	}
	createWatermark() {
		let e = this.chart.panes()[0];
		if (!e) throw Error("Chart has no pane");
		return f(e, {
			visible: !1,
			horzAlign: "center",
			vertAlign: "center",
			lines: []
		});
	}
	createExtensions() {
		let e = this.pointerHandlers;
		return {
			chart: this.chart,
			container: this.container,
			priceSeries: () => this.layer.priceSeries(),
			volumeSeries: () => this.layer.volumeSeries(),
			candles: () => this.candles,
			attachPrimitive: (e) => this.layer.attachPrimitive(e),
			addPane: (e) => this.addPane(e),
			onPointer: (t, n) => e[t].add(n),
			onKey: (e) => this.keyHandlers.add(e),
			onWheel: (e) => this.wheelHandlers.add(e),
			onCandles: (e) => this.candleHandlers.add(e),
			onCrosshairMove: (e) => this.crosshairHandlers.add(e),
			onPriceSeriesChange: (e) => this.seriesHandlers.add(e),
			priceAt: (e, t) => this.priceAt(e, t),
			timeAt: (e) => this.timeAt(e),
			releaseInput: () => this.input.release()
		};
	}
	listen() {
		return An({
			container: this.container,
			pointer: this.pointerHandlers,
			key: this.keyHandlers,
			wheel: this.wheelHandlers,
			hit: (e) => this.hit(e),
			coreWheel: (e) => {
				this.wheel?.handle(e) && this.reportAutoScale();
			},
			lockInput: (e) => this.lockInput(e),
			pointerLeft: () => this.events.onCrosshairTime?.(null),
			pointerUp: () => this.reportAutoScale()
		});
	}
	lockInput(e) {
		let t = !this.wheel || Fn;
		this.chart.applyOptions({
			handleScroll: !e,
			handleScale: !e && t
		});
	}
	hit(e) {
		let t = this.chart.chartElement().getBoundingClientRect(), n = e.clientX - t.left, r = e.clientY - t.top;
		return {
			x: n,
			y: r,
			time: this.timeAt(n),
			price: this.priceAt(n, r),
			event: e
		};
	}
	addPane(e = 1) {
		let t = this.chart.addPane(!0);
		return t.setStretchFactor(e), this.chart.panes()[0]?.setStretchFactor(Un), this.core.addGrid(this.chart), {
			index: t.paneIndex(),
			remove: Tn(() => {
				this.destroyed || this.chart.removePane(t.paneIndex());
			})
		};
	}
	priceAt(e, t) {
		let n = this.chart.timeScale(), r = this.chart.panes()[0]?.getHeight() ?? 0;
		return e < 0 || t < 0 || e > n.width() || t > r ? null : this.layer.candleSeries.coordinateToPrice(t);
	}
	timeAt(e) {
		let t = this.chart.timeScale();
		return L(t.coordinateToTime(e) ?? void 0) ?? Xe(this.candles, t.coordinateToLogical(e) ?? void 0, this.timeframeSeconds, this.skipsWeekends());
	}
	marginBars(e = this.chart.timeScale().options().barSpacing) {
		return this.display.marginRight * 6 / e;
	}
	replaceData(e, t) {
		let n = this.candles;
		n.length === 0 && this.setAutoScale(!0);
		let r = this.chart.timeScale(), i = t === "prepend" ? r.getVisibleLogicalRange() : null;
		if (this.layer.setData(), i) {
			let t = n.length - e;
			r.setVisibleLogicalRange({
				from: i.from + t,
				to: i.to + t
			});
		} else n.length > 0 && r.scrollToRealTime();
	}
	setClock() {
		this.core.setClock({
			candles: this.candles,
			timeframeSeconds: this.timeframeSeconds,
			timeZone: this.timeZone,
			skipWeekends: this.skipsWeekends()
		});
	}
	skipsWeekends() {
		return mn(this.display.offSessionBars, this.timeframeSeconds);
	}
	applyPalette() {
		let e = this.palette;
		this.chart.applyOptions(xn(e)), this.core.applyPalette(e, this.layer.colors(), this.display), this.layer.repaint(), this.renderWatermark();
	}
	applyDisplay() {
		let e = this.display;
		this.chart.applyOptions(bn(e)), this.core.applyDisplay(e, this.palette), this.applyScales(e), this.applyExtras(), this.layer.applyLook(), this.renderWatermark();
	}
	applyScales(e) {
		let t = this.chart.priceScale("right"), n = yn[e.scaleMode];
		n !== t.options().mode && (t.applyOptions({ mode: n }), this.setAutoScale(!0)), t.applyOptions({ scaleMargins: {
			top: e.marginTop / 100,
			bottom: e.marginBottom / 100
		} }), this.layer.applyVolumeMargins(), this.chart.applyOptions({ timeScale: { rightOffset: this.marginBars() } });
	}
	applyExtras() {
		this.core.applyExtras(this.display, this.features, this.priceVisible);
	}
	applyTexts() {
		this.core.applyTexts(this.texts), this.applyLocalization();
	}
	labelContext() {
		return {
			weekdays: this.texts.weekdays,
			timeZone: this.timeZone,
			timeframeSeconds: this.timeframeSeconds
		};
	}
	applyLocalization() {
		let e = this.labelContext();
		this.chart.applyOptions({ localization: { timeFormatter: (t) => this.formatCrosshairTime(L(t) ?? 0, e) } });
	}
	renderWatermark() {
		let e = this.features.watermark;
		this.watermark.applyOptions({
			visible: this.display.watermark && e !== null,
			lines: [{
				text: e ?? "",
				color: this.palette.watermark,
				fontSize: Wn
			}]
		});
	}
	syncWheel() {
		this.features.wheelZoom !== (this.wheel !== null) && (this.wheel ? (this.wheel.detach(), this.wheel = null) : this.wheel = Vn(this.chart, {
			lastIndex: () => this.candles.length - 1,
			rightOffset: () => this.marginBars()
		}));
	}
	reportAutoScale() {
		let { autoScale: e } = this.chart.priceScale("right").options();
		e !== this.autoScale && (this.autoScale = e, this.events.onAutoScaleChange?.(e));
	}
	reportLatestVisible(e) {
		let t = !e || e.to >= this.candles.length - 1;
		t !== this.latestVisible && (this.latestVisible = t, this.events.onLatestVisible?.(t));
	}
	onRange = (e) => {
		e && e.from < Hn && this.candles.length > 0 && this.events.onNeedMore?.(), this.reportLatestVisible(e), this.core.setRange(e);
	};
	onCrosshairMove = (e) => {
		this.crosshairHandlers.emit(e), this.showFutureTime(e);
		let t = L(e.time);
		e.sourceEvent && t !== null && this.events.onCrosshairTime?.(t), t === null || !e.point ? this.emitLatest() : this.events.onCrosshair?.({
			candle: Dn(this.candles, t),
			time: t
		});
	};
	showFutureTime({ point: e, logical: t }) {
		let n = this.candles.at(-1), r = Math.round(t ?? 0) - (this.candles.length - 1);
		if (!e || !n || r <= 0 || !this.display.crosshair) {
			this.core.setFuturePoint(null);
			return;
		}
		let i = M(n.time, r, this.timeframeSeconds, this.skipsWeekends());
		this.core.setFuturePoint({
			last: n.time,
			bars: r,
			text: this.formatCrosshairTime(i)
		});
	}
	emitLatest() {
		this.events.onCrosshair?.({
			candle: this.candles.at(-1) ?? null,
			time: null
		});
	}
};
// src/react/format.ts
function qn(e) {
	for (let [t, n] of [
		[1e9, "B"],
		[1e6, "M"],
		[1e3, "K"]
	]) if (Math.abs(e) >= t) return `${(e / t).toFixed(2)}${n}`;
	return e.toFixed(2);
}
function Jn(e) {
	return `${e >= 0 ? "+" : ""}${e.toFixed(2)}%`;
}
// src/react/ChartLegend.tsx
var Yn = "-";
function $(e) {
	let t = e.value === void 0 ? Yn : e.value.toFixed(e.digits);
	return /* @__PURE__ */ h("span", { children: [
		e.label,
		" ",
		/* @__PURE__ */ m("b", { children: t })
	] });
}
function Xn({ candle: e, precision: t, texts: n, parts: r }) {
	let i = e ? e.close - e.open : 0, a = e?.open ? i / e.open * 100 : 0;
	return /* @__PURE__ */ h("div", {
		className: "legend__ohlc",
		"data-direction": i >= 0 ? "up" : "down",
		children: [
			r.ohlc && /* @__PURE__ */ h(p, { children: [
				/* @__PURE__ */ m($, {
					label: n.open,
					value: e?.open,
					digits: t
				}),
				/* @__PURE__ */ m($, {
					label: n.high,
					value: e?.high,
					digits: t
				}),
				/* @__PURE__ */ m($, {
					label: n.low,
					value: e?.low,
					digits: t
				}),
				/* @__PURE__ */ m($, {
					label: n.close,
					value: e?.close,
					digits: t
				})
			] }),
			r.change && /* @__PURE__ */ m("b", { children: e ? Jn(a) : Yn }),
			r.volume && /* @__PURE__ */ h("span", { children: [
				n.volume,
				" ",
				/* @__PURE__ */ m("b", { children: e ? qn(e.volume) : Yn })
			] })
		]
	});
}
var Zn = {
	ohlc: !0,
	change: !0,
	volume: !0
};
function Qn(e) {
	let t = {
		...Zn,
		...e.parts
	};
	return !e.candle || !(t.ohlc || t.change || t.volume) ? null : /* @__PURE__ */ m(Xn, {
		candle: e.candle,
		precision: e.precision,
		texts: e.texts,
		parts: t
	});
}
function $n(e) {
	return e.title === void 0 && e.instrument === void 0 ? null : /* @__PURE__ */ h("div", {
		className: "legend__title",
		children: [e.title !== void 0 && /* @__PURE__ */ m("strong", { children: e.title }), e.instrument !== void 0 && /* @__PURE__ */ h("span", {
			className: "legend__instrument",
			children: ["· ", e.instrument]
		})]
	});
}
function er(e) {
	let { collapsed: t } = e, n = t ? e.texts.expand : e.texts.collapse;
	return /* @__PURE__ */ m("div", {
		className: "legend",
		children: /* @__PURE__ */ h("div", {
			className: "legend__head",
			children: [
				/* @__PURE__ */ m($n, {
					title: e.title,
					instrument: e.instrument
				}),
				!t && /* @__PURE__ */ m(Xn, {
					candle: e.info.candle ?? e.last,
					precision: e.precision,
					texts: e.texts,
					parts: Zn
				}),
				/* @__PURE__ */ m("button", {
					type: "button",
					className: "legend__collapse",
					"aria-expanded": !t,
					"aria-label": n,
					title: n,
					onClick: e.onToggle,
					children: t ? "+" : "-"
				})
			]
		})
	});
}
// src/react/useTradeChart.ts
var tr = {
	candle: null,
	time: null
};
function nr(e) {
	return e === void 0 || e === "dark" ? ae.dark : e === "light" ? ae.light : e;
}
function rr(e, t) {
	let [n, r] = te(tr), [i, a] = te(null), o = ee(t);
	return o.current = t, g(() => {
		let t = e.current;
		if (!t) return;
		let n = o.current, i = new Kn(t, {
			palette: nr(n.theme),
			display: n.display,
			texts: n.texts,
			timeZone: n.timeZone,
			timeframeSeconds: n.timeframe,
			precision: n.precision,
			chartType: n.chartType,
			features: n.features
		}, {
			onCrosshair: (e) => {
				r(e), o.current.onCrosshair?.(e);
			},
			onCrosshairTime: (e) => o.current.onCrosshairTime?.(e),
			onNeedMore: () => o.current.onNeedMore?.(),
			onLatestVisible: (e) => o.current.onLatestVisible?.(e),
			onAutoScaleChange: (e) => o.current.onAutoScaleChange?.(e)
		}), s = (n.layers ?? []).map((e) => e(i.extensions));
		return a(i), n.onReady?.(i), () => {
			s.forEach((e) => e()), a(null), i.destroy();
		};
	}, [e]), ir(i, t), n;
}
function ir(e, t) {
	g(() => e?.setPalette(nr(t.theme)), [e, t.theme]), g(() => {
		t.timeZone !== void 0 && e?.setTimeZone(t.timeZone);
	}, [e, t.timeZone]), g(() => e?.setTimeframe(t.timeframe), [e, t.timeframe]), g(() => e?.setPrecision(t.precision), [e, t.precision]), g(() => {
		t.chartType !== void 0 && e?.setChartType(t.chartType);
	}, [e, t.chartType]), g(() => {
		t.display && e?.setDisplay(t.display);
	}, [e, t.display]), g(() => {
		t.texts && e?.setTexts(t.texts);
	}, [e, t.texts]), g(() => {
		t.features && e?.setFeatures(t.features);
	}, [e, t.features]), g(() => e?.setMarkers(t.markers ?? []), [e, t.markers]), g(() => e?.setPriceLines(t.priceLines ?? []), [e, t.priceLines]), g(() => e?.setPriceVisible(t.priceVisible ?? !0), [e, t.priceVisible]), g(() => e?.setCandles(t.candles), [e, t.candles]);
}
// src/react/TradeChart.tsx
function ar(e) {
	let t = ee(null), [n, r] = te(!1), i = rr(t, e), { candles: a, legend: o } = e, s = a.at(-1) ?? null;
	return /* @__PURE__ */ h("div", {
		className: ["trade-chart-host", e.className].filter(Boolean).join(" "),
		children: [/* @__PURE__ */ m("div", {
			ref: t,
			className: "trade-chart-host__canvas"
		}), o !== !1 && /* @__PURE__ */ m(er, {
			info: i,
			last: s,
			precision: e.precision,
			texts: {
				...ue.legend,
				...e.texts?.legend
			},
			title: o?.title,
			instrument: o?.instrument,
			collapsed: n,
			onToggle: () => r((e) => !e)
		})]
	});
}
// src/index.ts
var or = "0.0.4";
export { tt as BarCountdownPrimitive, ae as CHART_PALETTES, mt as CHART_TYPES, pt as CHART_TYPE_GROUPS, er as ChartLegend, le as DEFAULT_DISPLAY, Pn as DEFAULT_FEATURES, ue as DEFAULT_TEXTS, Ve as FIGURE_SPACE, Tt as FUTURE_SHARE, nt as FutureTimeLabel, ce as HIGH_LOW_RANGES, at as HighLowLines, Qn as LegendValues, Ct as MAX_WHEEL_STEP, wt as MIN_VISIBLE_BARS, ft as PriceZoom, ct as RoundPricesPrimitive, Kt as SessionBreaksPrimitive, Be as TimeLabels, ar as TradeChart, Kn as TradeChartCore, or as VERSION, St as WHEEL_ZOOM, xt as WHEEL_ZOOM_RATE, Ht as WeekendsPrimitive, Ye as averageClose, Ce as barEnd, Se as barStart, xe as barsAfter, rt as barsInRange, Ze as candleUpdateKind, qt as candlesKind, Ft as clampRight, Ke as closedBarsOf, v as colorWithOpacity, se as contrastText, bt as createCrosshairBus, It as cursorLogical, Xe as extrapolateTime, V as formatCountdown, S as formatDateTime, Mt as futureLimit, Wt as hasSessionBreaks, gt as heikinAshi, k as hidesWeekends, it as highLow, ht as isChartType, W as isWeekend, H as labelTextColor, me as localDayStart, vt as logicalToX, re as mix, Je as nextHeikinAshi, He as padPrice, st as roundPrices, qe as sameClosedBars, Ue as scaleFormat, Gt as sessionBreakIndexes, Ie as ticksKey, M as timeAfter, Fe as timeTicks, L as timeToSeconds, I as toLineWidth, C as toTime, rr as useTradeChart, jt as wheelIntent, At as wheelPixels, Bt as withoutWeekends, yt as xToLogical, pe as zoneOffsetSeconds, Ge as zoomPriceRange, Pt as zoomSpan };
