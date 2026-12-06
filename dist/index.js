"use client";
import { AreaSeries as e, BarSeries as t, BaselineSeries as n, CandlestickSeries as r, CrosshairMode as i, HistogramSeries as a, LineSeries as o, LineStyle as s, LineType as c, PriceScaleMode as l, createChart as u, createSeriesMarkers as d, createTextWatermark as f } from "lightweight-charts";
import { i as p, n as m, r as h, t as ee } from "./colors-Bs8PP5JJ.js";
import { Fragment as te, jsx as g, jsxs as _ } from "react/jsx-runtime";
import { useEffect as v, useRef as ne, useState as re } from "react";
// src/palette.ts
var ie = (e) => [
	1,
	3,
	5
].map((t) => Number.parseInt(e.slice(t, t + 2), 16)), ae = (e) => `#${e.map((e) => Math.round(e).toString(16).padStart(2, "0")).join("")}`;
function oe(e, t) {
	let n = t > 0 ? 255 : 0, r = Math.abs(t);
	return ae(ie(e).map((e) => e + (n - e) * r));
}
function y(e, t) {
	let [n, r, i] = ie(e);
	return `rgba(${n}, ${r}, ${i}, ${Math.max(0, Math.min(100, t)) / 100})`;
}
function b(e, t) {
	let n = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(e);
	if (!n) return y(e, t);
	let [, r, i, a, o = "1"] = n, s = Number(o) * Math.max(0, Math.min(100, t)) / 100;
	return `rgba(${r}, ${i}, ${a}, ${Number(s.toFixed(3))})`;
}
var se = {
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
function ce(e) {
	let [t = 0, n = 0, r = 0] = ie(e).map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function x(e) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) return "#ffffff";
	let t = ce(e), n = 1.05 / (t + .05);
	return (t + .05) / .05 > n ? "#000000" : "#ffffff";
}
// src/types.ts
var le = ["visible", "all"], ue = {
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
	lineChartDash: "solid",
	alertLines: !0,
	alertLineWidth: 1,
	alertLineDash: "dashed",
	alertInput: !0
}, de = {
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
}, S = 86400, fe = (e) => String(e).padStart(2, "0"), pe = /* @__PURE__ */ new Map();
function me(e, t) {
	let n = pe.get(t);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: t,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric"
	}), pe.set(t, n));
	let r = Object.fromEntries(n.formatToParts(/* @__PURE__ */ new Date(e * 1e3)).map((e) => [e.type, Number(e.value)]));
	return {
		year: r.year ?? 1970,
		month: r.month ?? 1,
		day: r.day ?? 1,
		hour: r.hour ?? 0,
		minute: r.minute ?? 0
	};
}
function C(e, t) {
	let { year: n, month: r, day: i, hour: a, minute: o } = me(e, t);
	return Date.UTC(n, r - 1, i, a, o) / 1e3;
}
function he(e, t) {
	let n = Math.floor(e / 60) * 60;
	return C(n, t) - n;
}
function ge(e, t) {
	let n = C(e, t), r = Math.floor(n / S) * S;
	return r - he(r - he(e, t), t);
}
function _e(e) {
	let t = /* @__PURE__ */ new Map(), n = (t) => C(t, e) - t;
	return (r) => {
		let i = Math.floor(r / S) * S, a = t.get(i);
		if (a === void 0) {
			let e = n(i);
			a = e === n(i + S) ? e : null, t.set(i, a);
		}
		return a === null ? C(r, e) : r + a;
	};
}
function ve(e, t) {
	let { year: n, month: r, day: i } = me(e, t);
	return `${n}-${fe(r)}-${fe(i)}`;
}
function w(e, t) {
	let { hour: n, minute: r } = me(e, t);
	return `${ve(e, t)} ${fe(n)}:${fe(r)}`;
}
// src/render/dash.ts
function T(e, t) {
	return e === "dashed" ? [t * 4, t * 3] : e === "dotted" ? [.01, t * 2.5] : [];
}
// src/time/time.ts
var E = (e) => e, D = 2629746, ye = 86400, be = 7 * ye, xe = 4 * ye, O = 5 * ye;
function Se(e) {
	let t = e - xe, n = Math.floor(t / be);
	return n * O + Math.min(t - n * be, O);
}
var k = (e) => e >= 2629746 && e % 2629746 == 0, A = (e) => e <= ye;
function Ce(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return t.getUTCFullYear() * 12 - 23640 + t.getUTCMonth();
}
function j(e) {
	return Date.UTC(1970, e, 1) / 1e3;
}
function we(e) {
	let t = Ce(e), n = j(t);
	return t + (e - n) / (j(t + 1) - n);
}
function M(e, t, n, r) {
	if (k(n)) {
		let r = we(e) + t * n / D, i = Math.floor(r), a = j(i);
		return a + (r - i) * (j(i + 1) - a);
	}
	if (!r) return e + t * n;
	let i = Se(e) + t * n, a = Math.floor(i / O);
	return xe + a * be + (i - a * O);
}
function Te(e, t, n, r) {
	return k(n) ? (we(t) - we(e)) * D / n : (r ? Se(t) - Se(e) : t - e) / n;
}
function Ee(e, t) {
	if (k(t)) {
		let n = t / D;
		return j(Math.floor(Ce(e) / n) * n);
	}
	let n = t % be === 0 ? xe : 0;
	return Math.floor((e - n) / t) * t + n;
}
function De(e, t) {
	return k(t) ? j(Ce(e) + t / D) : e + t;
}
// src/time/timeTicks.ts
var Oe = 60, ke = 3600, N = 24 * ke, Ae = 30 * N, je = 12 * Ae, Me = 12, Ne = [
	...[
		1,
		2,
		5,
		10,
		15,
		30
	].map((e) => e * Oe),
	...[
		1,
		2,
		3,
		4,
		6,
		12
	].map((e) => e * ke),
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
	].map((e) => e * Ae),
	...[
		1,
		2,
		5,
		10
	].map((e) => e * je)
], Pe = {
	time: 0,
	day: 1,
	month: 2,
	year: 3
};
function Fe(e) {
	let t = (t) => Math.abs(Math.log(t / e));
	return Ne.reduce((e, n) => t(n) < t(e) ? n : e);
}
function Ie(e, t, n) {
	let r = [];
	for (let i = Math.ceil(e / n) * n; i <= t; i += n) r.push(i);
	return r;
}
function Le(e, t, n, r) {
	let i = new Date(Date.UTC(n, t + 1, 0)).getUTCDate(), a = [];
	for (let t = 0; t < i - r / 2; t += r) a.push(e + t * N);
	return a;
}
function Re(e, t, n) {
	if (n < N) return Ie(e, t, n);
	let r = [], i = /* @__PURE__ */ new Date(e * 1e3), a = i.getUTCFullYear();
	for (let e = i.getUTCMonth();; e += 1) {
		let i = Date.UTC(a, e, 1) / 1e3;
		if (i > t) return r;
		n < Ae ? r.push(...Le(i, e, a, n / N)) : (a * 12 + e) % (n / Ae) === 0 && r.push(i);
	}
}
function ze(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return e % N === 0 ? t.getUTCDate() === 1 ? t.getUTCMonth() === 0 ? Pe.year : Pe.month : Pe.day : Pe.time;
}
function Be({ times: e, barSeconds: t, skipWeekends: n }, r) {
	let i = e.length - 1, a = e[i] ?? 0;
	if (r > a) return i + Math.ceil(Te(a, r, t, n));
	let o = 0, s = i;
	for (; o < s;) {
		let t = Math.floor((o + s) / 2);
		(e[t] ?? 0) < r ? o = t + 1 : s = t;
	}
	return o;
}
function Ve(e) {
	let { times: t, barSeconds: n, skipWeekends: r, months: i, timeZone: a } = e, o = t.length - 1, s = t[o], c = Math.max(0, Math.ceil(e.from)), l = Math.floor(e.to);
	if (s === void 0 || l < c) return [];
	let u = (e) => t[e] ?? M(s, e - o, n, r), d = (e.to - e.from) * n * (r ? 1.4 : 1), f = Fe(Math.max(n, d / Math.max(1, Math.min(Me, e.fits)))), p = C(u(c), a), m = C(u(l), a), h = p - u(c), ee = /* @__PURE__ */ new Map();
	return Re(p, m, f).forEach((t) => {
		if (t < p || t > m) return;
		let n = t - h, r = Be(e, t - (C(n, a) - n)), o = ze(t), s = ee.get(r);
		if (r > l || s && s.rank >= o) return;
		let c = w(u(r), a), d = /* @__PURE__ */ new Date(t * 1e3), f = [
			c.slice(11, 16),
			String(Number(c.slice(8, 10))),
			i[d.getUTCMonth()] ?? c.slice(0, 7),
			String(d.getUTCFullYear())
		][o];
		ee.set(r, {
			logical: r,
			rank: o,
			text: f ?? ""
		});
	}), [...ee.values()].sort((e, t) => e.logical - t.logical);
}
var He = (e) => [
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
].join(), Ue = 60, We = 8, Ge = 6, Ke = class {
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
			fits: Math.floor(e / Ue)
		}, i = He(r);
		i !== this.key && (this.key = i, this.ticks = Ve(r));
		let a = this.state.times.length - 1, o = t.timeToCoordinate(E(this.state.times[a] ?? 0));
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
			l < 0 || u > t || c.some((e) => l < e.right + We && u > e.left - We) || (c.push({
				left: l,
				right: u
			}), e.fillText(a.text, n, Ge + r / 4 + r / 2));
		});
	}
	drawGrid(e, t, n) {
		let { grid: r, gridColor: i } = this.state;
		r.visible && (e.strokeStyle = i, e.lineWidth = 1, e.setLineDash(T(r.dash, 1)), e.beginPath(), this.visible(t).forEach(({ x: t }) => {
			e.moveTo(Math.round(t) + .5, 0), e.lineTo(Math.round(t) + .5, n);
		}), e.stroke(), e.setLineDash([]));
	}
}, qe = " ", Je = (e, t) => ` ${e.toFixed(t)} `;
function Ye(e) {
	return {
		type: "custom",
		minMove: 10 ** -e,
		formatter: (t) => Je(t, e)
	};
}
var Xe = 1e4;
function Ze({ from: e, to: t }, n, r) {
	if (!r) {
		let r = (e + t) / 2, i = (t - e) / 2 * n;
		return {
			from: r - i,
			to: r + i
		};
	}
	let i = Math.max(e, t / Xe), a = Math.sqrt(i * t), o = Math.min(Math.sqrt(t / i) ** n, Math.sqrt(Xe));
	return {
		from: a / o,
		to: a * o
	};
}
function P(e) {
	return e <= 1 ? 1 : e === 2 ? 2 : e === 3 ? 3 : 4;
}
var Qe = (e) => ({
	length: e.length,
	first: e.length > 1 ? e[0] : void 0,
	last: e.at(-2)
}), $e = (e, t) => e.length === t.length && e.first === t.first && e.last === t.last;
function et(e, t) {
	let n = (t.open + t.high + t.low + t.close) / 4, r = e ? (e.open + e.close) / 2 : (t.open + t.close) / 2;
	return {
		...t,
		open: r,
		close: n,
		high: Math.max(t.high, r, n),
		low: Math.min(t.low, r, n)
	};
}
var tt = (e) => typeof e == "number" ? e : null;
function nt(e) {
	return e.length === 0 ? 0 : e.reduce((e, t) => e + t.close, 0) / e.length;
}
function rt(e, t, n, r = !1) {
	let i = e.at(-1), a = e[0];
	return t === void 0 || !i || !a ? null : t < 0 ? a.time : M(i.time, Math.round(t - (e.length - 1)), n, r);
}
function it(e, t) {
	let n = e[0];
	return {
		tail: n !== void 0 && t[0]?.time === n.time && (t.length === e.length || t.length === e.length + 1),
		prepend: e.length > 0 && t.length > e.length && t.at(-1)?.time === e.at(-1)?.time
	};
}
// src/primitives/barCountdown.ts
var at = 60, F = 3600, ot = 24 * F, st = 5, ct = (e) => e.replace(/\d/g, "0"), I = (e) => String(e).padStart(2, "0");
function lt(e) {
	let t = Math.max(0, Math.floor(e));
	if (t >= ot) return `${Math.floor(t / ot)}d ${I(Math.floor(t % ot / F))}h`;
	let n = Math.floor(t / F), r = `${I(Math.floor(t % F / at))}:${I(t % at)}`;
	return n > 0 ? `${I(n)}:${r}` : r;
}
function ut(e) {
	let t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(e), n = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(e), [r, i, a] = t ? t.slice(1, 4).map((e) => Number.parseInt(e, 16)) : n?.slice(1, 4).map(Number) ?? [
		0,
		0,
		0
	];
	return .199 * (r ?? 0) + .687 * (i ?? 0) + .114 * (a ?? 0) > 160 ? "#000000" : "#ffffff";
}
var dt = class {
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
			return e === null ? "" : " " + ct(lt(e));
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
		let r = De(t.time, n) - Date.now() / 1e3;
		return r < -60 ? null : r;
	}
	draw(e) {
		let { last: t } = this.state, n = this.params, r = this.secondsLeft();
		if (!t || !n || r === null) return;
		let { series: i, chart: a } = n, o = i.priceToCoordinate(t.close);
		if (o === null) return;
		let s = this.state.fixed || (t.close >= t.open ? this.state.up : this.state.down), { fontSize: c, fontFamily: l } = a.options().layout, u = c / 12 * 5, d = c + 2 * (c / 12 * 2.5), f = i.priceFormatter().format(t.close), p = lt(r);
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
		let { y: i, text: a, padding: o, labelHeight: s } = r, c = Math.ceil(e.measureText(r.priceText.replace(/[2-9]/g, "0")).width), l = Math.ceil(e.measureText(ct(a)).width), u = e.measureText(" ").width, d = (e) => Math.round((1 + o * 2 + e + st) * t), f = d(c), p = Math.max(1, Math.floor(n)), m = Math.round(s * n);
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
		e.font = `${l * n}px ${u}`, e.fillStyle = ut(c), e.globalAlpha = .75, e.textAlign = "left", e.textBaseline = "middle";
		let d = e.measureText(o), f = ((d.actualBoundingBoxAscent || 0) - (d.actualBoundingBoxDescent || 0)) / 2;
		e.fillText(o, (st + s + i) * t, a + r / 2 + f);
	}
}, ft = class {
	params = null;
	point = null;
	background = "#4c525e";
	views = [{
		coordinate: () => this.coordinate() ?? 0,
		text: () => this.point?.text ?? "",
		textColor: () => ut(this.background),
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
		let t = e.timeToCoordinate(E(this.point.last));
		return t === null ? null : t + this.point.bars * e.options().barSpacing;
	}
};
// src/primitives/highLow.ts
function pt(e, t) {
	if (!t) return e;
	let n = Math.max(0, Math.floor(t.from)), r = Math.min(e.length - 1, Math.ceil(t.to));
	return r < n ? [] : e.slice(n, r + 1);
}
function mt(e) {
	if (e.length === 0) return null;
	let t = -1e400, n = 1e400;
	for (let r of e) t = Math.max(t, r.high), n = Math.min(n, r.low);
	return {
		high: t,
		low: n
	};
}
var ht = class {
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
				e.fillStyle = this.color, e.beginPath(), e.roundRect(c, i - o / 2, s, o, 2), e.fill(), e.fillStyle = x(this.color), e.fillText(r, c + a, i);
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
		let e = mt(this.mode === "visible" ? pt(this.candles, this.range) : this.candles);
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
}, gt = 5;
function _t(e) {
	let t = [...e].sort((e, t) => e - t), n = t.slice(1).map((e, n) => e - (t[n] ?? e)).filter((e) => e > 0);
	if (n.length === 0) return [];
	let r = Math.min(...n), i = 10 ** (Math.floor(Math.log10(r) + 1e-6) + 1);
	return e.filter((e) => Math.abs(e / i - Math.round(e / i)) < 1e-6);
}
var vt = class {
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
			...Ye(e),
			tickmarksFormatter: (t) => {
				this.prices = this.showsPrices() ? _t(t) : [];
				let n = new Set(this.prices);
				return t.map((t) => n.has(t) ? "" : Je(t, e));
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
		let o = Math.round(gt + n / 12 * gt);
		this.prices.forEach((n) => {
			let r = t.series.priceToCoordinate(n);
			if (r === null) return;
			let i = n.toFixed(this.precision), s = e.measureText(i), c = (s.actualBoundingBoxAscent - s.actualBoundingBoxDescent) / 2;
			e.fillText(i, o + a, r + c);
		});
	}
}, yt = 20, bt = ({ from: e, to: t }, n) => {
	let r = (e) => Math.log10(e + 10 ** -n) + n;
	return {
		from: r(e),
		to: r(t)
	};
};
function xt(e, t) {
	e.setVisibleRange(bt(t, yt));
	let n = e.getVisibleRange();
	if (!n) return;
	let r = Math.round(Math.log10(n.to / t.to));
	e.setVisibleRange(bt(t, yt - r));
}
var St = class {
	last = null;
	zoom(e, t) {
		let { mode: n } = e.options(), r = e.getVisibleRange();
		if (!r || (n === l.Normal && e.setVisibleRange(Ze(r, t, !1)), n !== l.Logarithmic)) return;
		let i = Ze(this.last?.reported.from === r.from && this.last.reported.to === r.to && this.last ? this.last.exact : r, t, !0);
		xt(e, i);
		let a = e.getVisibleRange();
		this.last = a && {
			exact: i,
			reported: a
		};
	}
}, Ct = [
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
], wt = Ct.flat(), Tt = (e) => wt.some((t) => t === e);
function Et(e) {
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
var L = (e) => e;
function Dt(e, t) {
	let n = e.logicalToCoordinate(L(t)), r = e.logicalToCoordinate(L(t + 1));
	return n === null || r === null ? null : r - n;
}
function Ot(e, t) {
	let n = Math.floor(t), r = e.logicalToCoordinate(L(n)), i = Dt(e, n);
	return r === null || i === null ? null : r + (t - n) * i;
}
function kt(e, t) {
	let n = e.coordinateToLogical(t);
	if (n === null) return null;
	let r = e.logicalToCoordinate(L(n)), i = Dt(e, n);
	return r === null || !i ? null : n + (t - r) / i;
}
// src/math/crosshairBus.ts
function At() {
	let e = /* @__PURE__ */ new Set();
	return {
		publish: (t, n) => e.forEach((e) => e(t, n)),
		subscribe(t) {
			return e.add(t), () => e.delete(t);
		}
	};
}
// src/wheelZoom.ts
var jt = .002, Mt = .0015, Nt = 100, Pt = 5, Ft = .9, It = 33, Lt = 400, Rt = 30, zt = .01;
function Bt(e, t) {
	return t === 1 ? e * It : t === 2 ? e * Lt : e;
}
function Vt(e) {
	return e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? "pan" : e.metaKey || e.ctrlKey ? "zoom-cursor" : "zoom-last";
}
function Ht(e, t) {
	return (n) => e + Math.max(t, Ft * n) + .5;
}
function Ut(e, t, n) {
	let r = e, i = t;
	for (let e = 0; e < Rt; e += 1) {
		let e = (r + i) / 2;
		n(e) ? r = e : i = e;
	}
	return r;
}
function Wt(e, t, n, r, i = 5) {
	let a = e.to - e.from;
	if (!(a > 0) || !Number.isFinite(t)) return e;
	let o = Math.min(e.to, Math.max(e.from, t)), s = (o - e.from) / a, c = a * Math.exp(n * jt);
	c = Math.max(c, Math.min(a, i));
	let l = Math.min(r.min, e.from);
	s > 0 && (c = Math.min(c, (o - l) / s));
	let u = (t) => o + (1 - s) * t <= Math.max(r.maxRight(t), e.to) + zt;
	c > a && !u(c) && (c = Ut(a, c, u));
	let d = o - s * c;
	return {
		from: d,
		to: d + c
	};
}
function Gt(e, t) {
	let n = t(e.to - e.from), r = e.to - n;
	return r <= zt ? e : {
		from: e.from - r,
		to: n
	};
}
function Kt(e, t, n) {
	return e.to - (n - 1 - t) * (e.to - e.from) / n;
}
// src/time/weekends.ts
var qt = 86400, Jt = 4;
function R(e) {
	let t = (Math.floor(e / qt) + Jt) % 7;
	return t === 0 || t === 6;
}
function Yt(e, t, n) {
	if (!A(t)) return [];
	let r = t < qt ? _e(n) : (e) => e, i = [];
	return e.forEach((e, t) => {
		if (!R(r(e))) return;
		let n = i.at(-1);
		n && n[1] === t - 1 ? n[1] = t : i.push([t, t]);
	}), i;
}
function Xt(e, t) {
	return A(t) ? e.filter((e) => !R(e.time)) : e;
}
function Zt(e, t, n) {
	let r = e[t], i = e[n];
	return r === void 0 || i === void 0 ? [] : [{
		before: e[t - 1],
		first: r,
		last: i,
		after: e[n + 1]
	}];
}
var Qt = class {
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
		let r = Yt(e, t, n);
		this.spans = r.flatMap(([t, n]) => Zt(e, t, n)), this.params?.requestUpdate();
	}
	paneViews() {
		return this.visible ? [this.paneView] : [];
	}
	draw(e, t) {
		let n = this.params?.chart.timeScale();
		if (!n) return;
		let r = n.options().barSpacing / 2, i = (e) => e === void 0 ? null : n.timeToCoordinate(E(e));
		e.fillStyle = this.color, this.spans.forEach((n) => {
			let a = i(n.first), o = i(n.last);
			if (a === null || o === null) return;
			let s = i(n.before), c = i(n.after), l = s === null ? a - r : (s + a) / 2, u = c === null ? o + r : (o + c) / 2;
			e.fillRect(Math.round(l), 0, Math.round(u) - Math.round(l), t);
		});
	}
}, $t = 86400;
function en(e) {
	return e < $t;
}
function tn(e, t, n, r = !1) {
	if (!en(t)) return [];
	let i = _e(n), a = e.map(i), o = (e) => Math.floor(e / $t);
	return a.flatMap((e, t) => {
		let n = a[t - 1];
		return n !== void 0 && o(n) !== o(e) && !(r && R(e)) ? [t] : [];
	});
}
var nn = class {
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
		this.pairs = tn(e, t, n, r).flatMap((t) => {
			let n = e[t - 1], r = e[t];
			return n === void 0 || r === void 0 ? [] : [[n, r]];
		}), this.params?.requestUpdate();
	}
	paneViews() {
		return this.visible ? [this.paneView] : [];
	}
	draw(e, t) {
		let n = this.params?.chart.timeScale();
		n && (e.strokeStyle = this.color, e.lineWidth = this.width, e.setLineDash(T(this.dash, this.width)), e.lineCap = "round", this.pairs.forEach(([r, i]) => {
			let a = n.timeToCoordinate(E(r)), o = n.timeToCoordinate(E(i));
			if (a === null || o === null) return;
			let s = (a + o) / 2;
			e.beginPath(), e.moveTo(Math.round(s) + .5, 0), e.lineTo(Math.round(s) + .5, t), e.stroke();
		}));
	}
}, rn = [
	"left",
	"center",
	"right"
], an = [
	"above",
	"on",
	"below"
], on = [
	"highLow",
	"openClose",
	"open",
	"high",
	"low",
	"close",
	"middle"
], z = {
	hline: {
		points: 1,
		stroke: !0,
		fill: !1,
		text: !0
	},
	hray: {
		points: 1,
		stroke: !0,
		fill: !1,
		text: !0
	},
	vline: {
		points: 1,
		stroke: !0,
		fill: !1,
		text: !0
	},
	trend: {
		points: 2,
		stroke: !0,
		fill: !1,
		text: !0
	},
	circle: {
		points: 2,
		stroke: !0,
		fill: !0,
		text: !1
	},
	rectangle: {
		points: 2,
		stroke: !0,
		fill: !0,
		text: !1
	},
	triangle: {
		points: 3,
		stroke: !0,
		fill: !0,
		text: !1
	},
	path: {
		points: null,
		stroke: !0,
		fill: !1,
		text: !0
	},
	channel: {
		points: 3,
		stroke: !0,
		fill: !0,
		text: !0
	},
	arrow: {
		points: 2,
		stroke: !0,
		fill: !1,
		text: !0
	},
	arrowUp: {
		points: 1,
		stroke: !1,
		fill: !1,
		text: !1
	},
	arrowDown: {
		points: 1,
		stroke: !1,
		fill: !1,
		text: !1
	},
	text: {
		points: 1,
		stroke: !1,
		fill: !1,
		text: !0
	},
	fib: {
		points: 2,
		stroke: !0,
		fill: !0,
		text: !1
	},
	fibExtension: {
		points: 3,
		stroke: !0,
		fill: !0,
		text: !1
	},
	pitchfork: {
		points: 3,
		stroke: !0,
		fill: !0,
		text: !1
	},
	brush: {
		points: null,
		stroke: !0,
		fill: !1,
		text: !1
	},
	barsPattern: {
		points: 2,
		stroke: !1,
		fill: !1,
		text: !1
	},
	measure: {
		points: 2,
		stroke: !1,
		fill: !1,
		text: !1
	},
	long: {
		points: 3,
		clicks: 1,
		stroke: !1,
		fill: !1,
		text: !1
	},
	short: {
		points: 3,
		clicks: 1,
		stroke: !1,
		fill: !1,
		text: !1
	}
}, sn = [
	"measure",
	"long",
	"short"
], cn = [
	"arrowUp",
	"arrowDown",
	...sn
], ln = Object.keys(z).filter(vn), un = [
	"solid",
	"dashed",
	"dotted"
], dn = [
	1,
	2,
	3,
	4
], fn = [
	12,
	14,
	16,
	20,
	24,
	28
], pn = [
	0,
	.236,
	.382,
	.5,
	.618,
	.786,
	1
], mn = [
	0,
	.236,
	.382,
	.5,
	.618,
	.786,
	1,
	1.618,
	2.618,
	3.618,
	4.236
], hn = 1.5, gn = 2, _n = {
	arrowUp: "#089981",
	arrowDown: "#f23645"
};
function vn(e) {
	return typeof e == "string" && e in z;
}
function yn(e) {
	return e !== "text" && z[e].text;
}
function bn(e) {
	return {
		color: _n[e] ?? "#2962ff",
		opacity: 100,
		width: 2,
		dash: "solid",
		fill: z[e].fill,
		fillColor: null,
		fillOpacity: 15,
		fontSize: yn(e) ? 12 : 16,
		textColor: null,
		bold: !1,
		italic: !1,
		textAlign: "right",
		textPosition: "above",
		barsMode: "highLow"
	};
}
function xn(e, t, n, r) {
	if (t) return e.map((e, n) => ({
		time: t.time === n ? r.time : e.time,
		price: t.price === n ? r.price : e.price
	}));
	let i = r.time - n.time, a = r.price - n.price;
	return e.map((e) => ({
		time: e.time + i,
		price: e.price + a
	}));
}
// src/drawings/geometry.ts
function B(e, t, n, r = !1) {
	let i = e[0], a = e.at(-1);
	if (i === void 0 || a === void 0) return null;
	if (t <= i) return Te(i, t, n, r);
	if (t >= a) return e.length - 1 + Te(a, t, n, r);
	let o = 0, s = e.length - 1;
	for (; s - o > 1;) {
		let n = Math.floor((o + s) / 2);
		(e[n] ?? 0) <= t ? o = n : s = n;
	}
	let c = e[o] ?? t, l = e[s] ?? t;
	return o + (l === c ? 0 : (t - c) / (l - c));
}
function Sn(e, t, n, r = !1) {
	let i = e[0], a = e.at(-1);
	return i === void 0 || a === void 0 ? null : t < 0 ? M(i, t, n, r) : e[t] ?? M(a, t - (e.length - 1), n, r);
}
function V(e, t) {
	return Math.hypot(e.x - t.x, e.y - t.y);
}
function Cn(e, t, n) {
	let r = n.x - t.x, i = n.y - t.y, a = r * r + i * i;
	if (a === 0) return V(e, t);
	let o = Math.max(0, Math.min(1, ((e.x - t.x) * r + (e.y - t.y) * i) / a));
	return V(e, {
		x: t.x + o * r,
		y: t.y + o * i
	});
}
function H(e, t, n = !1) {
	let r = n && t[0] ? [...t, t[0]] : t, i = 1e400;
	for (let t = 1; t < r.length; t += 1) {
		let n = r[t - 1], a = r[t];
		n && a && (i = Math.min(i, Cn(e, n, a)));
	}
	return i;
}
function U(e, t) {
	let n = !1;
	for (let r = 0, i = t.length - 1; r < t.length; i = r, r += 1) {
		let a = t[r], o = t[i];
		if (!a || !o) return !1;
		a.y > e.y != o.y > e.y && e.x < (o.x - a.x) * (e.y - a.y) / (o.y - a.y) + a.x && (n = !n);
	}
	return n;
}
function wn(e, t, n) {
	let r = t.x === e.x ? 0 : (t.y - e.y) / (t.x - e.x), i = n.y - (e.y + r * (n.x - e.x)), a = (e, t) => ({
		x: e.x,
		y: e.y + t
	});
	return {
		base: [e, t],
		parallel: [a(e, i), a(t, i)],
		middle: [a(e, i / 2), a(t, i / 2)]
	};
}
function Tn(e, t) {
	return pn.map((n) => ({
		level: n,
		price: t + (e - t) * n
	}));
}
function En(e, t, n) {
	let r = Math.atan2(t.y - e.y, t.x - e.x), i = (e) => ({
		x: t.x - n * Math.cos(r + e),
		y: t.y - n * Math.sin(r + e)
	});
	return [i(Math.PI / 7), i(-Math.PI / 7)];
}
function Dn(e, t) {
	let n = (n, r) => ({
		x: e.x + n,
		y: e.y - t * r
	});
	return [
		n(0, 0),
		n(9, 10),
		n(4, 10),
		n(4, 24),
		n(-4, 24),
		n(-4, 10),
		n(-9, 10)
	];
}
function On(e, t, n) {
	return mn.map((r) => ({
		level: r,
		price: n + (t - e) * r
	}));
}
function kn(e, t, n, r) {
	let i = {
		x: (t.x + n.x) / 2,
		y: (t.y + n.y) / 2
	}, a = i.x - e.x, o = i.y - e.y, s = (e) => {
		if (a <= 0) return [e, {
			x: e.x + a,
			y: e.y + o
		}];
		let t = Math.max(r - e.x, 0) / a;
		return [e, {
			x: e.x + a * t,
			y: e.y + o * t
		}];
	};
	return {
		median: s(e),
		first: s(t),
		second: s(n)
	};
}
function An(e, t, n, r = !1) {
	let i = Math.floor(t), a = Sn(e, i, n, r), o = Sn(e, i + 1, n, r);
	return a === null || o === null ? null : a + (t - i) * (o - a);
}
// src/drawings/barsPattern.ts
var jn = 2;
function Mn(e, t, n) {
	let r = Math.min(t, n), i = Math.max(t, n), a = e.filter(({ time: e }) => e >= r && e <= i), o = a[0], s = a.at(-1);
	if (!o || !s || a.length < 2) return null;
	let { high: c, low: l } = Nn(a);
	return {
		points: [{
			time: o.time,
			price: c
		}, {
			time: s.time,
			price: l
		}],
		bars: a.map((e) => ({
			open: e.open,
			high: e.high,
			low: e.low,
			close: e.close
		}))
	};
}
function Nn(e) {
	return e.reduce((e, t) => ({
		high: Math.max(e.high, t.high),
		low: Math.min(e.low, t.low)
	}), {
		high: -1e400,
		low: 1e400
	});
}
function Pn(e, t) {
	switch (t) {
		case "highLow": return [e.high, e.low];
		case "openClose": return [e.open, e.close];
		case "middle": {
			let t = (e.high + e.low) / 2;
			return [t, t];
		}
		default: return [e[t], e[t]];
	}
}
var Fn = (e) => e !== "highLow" && e !== "openClose";
function In(e, t, [n, r], [i, a], o) {
	if (!n || !r || !i || !a) return [];
	let { high: s, low: c } = Nn(e), l = (e) => o(n.price + (s === c ? .5 : (s - e) / (s - c)) * (r.price - n.price)), u = (a.x - i.x) / Math.max(e.length - 1, 1);
	return e.flatMap((e, n) => {
		let [r, a] = Pn(e, t).map(l);
		return r == null || a == null ? [] : [{
			x: i.x + n * u,
			from: r,
			to: a
		}];
	});
}
function Ln(e, t, n, r, i, a) {
	let o = (e) => B(r, e, i, a), s = o(t.time), c = o(n.time);
	return e.map((e) => {
		let l = o(e.time);
		return {
			time: (s === null || c === null || l === null ? null : An(r, l + c - s, i, a)) ?? e.time,
			price: e.price + n.price - t.price
		};
	});
}
var Rn = ([e, t]) => e && t ? [{
	time: t.time,
	price: e.price
}, {
	time: e.time,
	price: t.price
}] : [], zn = ([e, t]) => e && t ? [{
	time: e.time,
	price: t.price
}, {
	time: t.time,
	price: e.price
}] : [], Bn = 20, Vn = 2, Hn = 4, Un = .001, Wn = (e) => e === "long" || e === "short";
function Gn(e, t) {
	let n = e.slice(-14), r = n.reduce((e, t) => e + (t.high - t.low), 0), i = n.length > 0 ? r / n.length : 0;
	return i > 0 ? i : Math.abs(t) * Un || Un;
}
function Kn(e, t, n, r, i) {
	let a = e === "long" ? 1 : -1;
	return [
		t,
		{
			time: M(t.time, 20, r, i),
			price: t.price + a * Hn * n
		},
		{
			time: t.time,
			price: t.price - a * Vn * n
		}
	];
}
function qn(e) {
	let [t, n, r] = e;
	if (!t || !n || !r) return {
		reward: 0,
		risk: 0,
		rewardPercent: 0,
		riskPercent: 0,
		ratio: 0
	};
	let i = Math.abs(n.price - t.price), a = Math.abs(t.price - r.price), o = (e) => t.price === 0 ? 0 : e / Math.abs(t.price) * 100;
	return {
		reward: i,
		risk: a,
		rewardPercent: o(i),
		riskPercent: o(a),
		ratio: a === 0 ? 0 : i / a
	};
}
function Jn(e, t) {
	if (!Wn(e)) return t;
	let [n, r, i] = t;
	if (!n || !r || !i) return t;
	let a = e === "long" ? Math.max : Math.min, o = e === "long" ? Math.min : Math.max;
	return [
		n,
		{
			time: Math.max(r.time, n.time),
			price: a(r.price, n.price)
		},
		{
			...i,
			price: o(i.price, n.price)
		}
	];
}
// src/drawings/measure.ts
function Yn(e, t, n) {
	let r = t.price - e.price;
	return {
		change: r,
		percent: e.price === 0 ? 0 : r / Math.abs(e.price) * 100,
		bars: n,
		seconds: t.time - e.time
	};
}
function Xn(e) {
	let t = Math.floor(Math.abs(e) / 60), n = Math.floor(t / 1440), r = Math.floor(t % 1440 / 60);
	if (n > 0) return r > 0 ? `${n}d ${r}h` : `${n}d`;
	if (r > 0) {
		let e = t % 60;
		return e > 0 ? `${r}h ${e}m` : `${r}h`;
	}
	return `${t}m`;
}
function Zn(e, t, n) {
	let r = e.change >= 0 ? "+" : "-", i = t(Math.abs(e.change)), a = Math.abs(e.percent).toFixed(2), o = n.replace("{count}", String(Math.abs(e.bars)));
	return [`${r}${i} (${r}${a}%)`, `${o}, ${Xn(e.seconds)}`];
}
// src/drawings/magnet.ts
function Qn(e, t, n, r) {
	let i = e, a = r;
	for (let e of [
		t.open,
		t.high,
		t.low,
		t.close
	]) {
		let t = n(e);
		t <= a && (i = e, a = t);
	}
	return i;
}
// src/alerts/alertsFeature.ts
function $n(e) {
	return {
		main: e.alert,
		hover: e.alert,
		onMain: "#ffffff",
		labelBackground: e.alertLabel.background,
		labelText: e.alertLabel.text,
		removeHover: e.alertLabel.removeHover,
		divider: e.alertLabel.divider,
		marker: e.alertMarker,
		button: e.crosshairLabel,
		buttonHover: oe(e.crosshairLabel, .15)
	};
}
function er(e, t) {
	return t.alertLines ? e.map(({ id: e, price: t }) => ({
		id: e,
		price: t
	})) : [];
}
var tr = class {
	options;
	plugin = null;
	detach = null;
	alerts = [];
	selected = null;
	held = !1;
	heldReleased = !1;
	clickPending = !1;
	constructor(e) {
		this.options = e;
		let { onPointer: t } = e.extensions;
		t("down", (e) => (this.held = this.grabs(e), this.heldReleased = !1, this.clickPending = !1, this.held)), t("up", () => this.held ? (this.held = !1, this.clickPending = !0, !0) : !1), t("move", () => (this.clickPending = !1, !1)), t("click", () => this.clickPending ? (this.clickPending = !1, !0) : !1), t("dblclick", (e) => {
			if (!this.inputEnabled() || p(e.event)) return !1;
			let t = this.onLine(e);
			return t !== null && (this.options.events().onAlertEdit?.(t), !0);
		});
	}
	sync(e) {
		if (e === (this.plugin !== null)) return;
		if (!e) {
			this.detach?.(), this.detach = null, this.plugin = null;
			return;
		}
		let t = (this.options.createPlugin ?? nr)(this.pluginOptions());
		this.plugin = t, this.detach = this.options.extensions.attachPrimitive(t), this.refresh(), t.setSelected(this.selected);
	}
	setAlerts(e) {
		this.alerts = e, this.refresh();
	}
	setSelected(e) {
		this.selected = e, this.plugin?.setSelected(e);
	}
	refresh() {
		let e = this.plugin;
		if (!e) return;
		let { palette: t, display: n } = this.options.state();
		e.setInputEnabled(n.alertInput), !n.alertInput && this.held && !this.heldReleased && (this.heldReleased = !0, this.options.extensions.releaseInput()), e.setColors($n(t)), e.setLineStyle(n.alertLineWidth, T(n.alertLineDash, n.alertLineWidth)), e.setAlerts(er(this.alerts, n));
	}
	alertIdAt(e) {
		return !this.plugin || e < 0 || e >= this.options.state().paneHeight ? null : this.plugin.alertIdAt(e);
	}
	onLine({ x: e, y: t }) {
		return this.inPlot(e) ? this.alertIdAt(t) : null;
	}
	grabs({ x: e, y: t, event: n }) {
		return !this.inputEnabled() || p(n) || n.button !== 0 || !this.inPlot(e) || !this.plugin ? !1 : this.plugin.hitsControl(e, t) ? !0 : this.alertIdAt(t) !== null && this.plugin.grabbableAt(t) !== null;
	}
	inputEnabled() {
		return this.options.state().display.alertInput;
	}
	inPlot(e) {
		return e >= 0 && e <= this.options.state().paneWidth;
	}
	pluginOptions() {
		return {
			onAdd: (e, { x: t, y: n }) => {
				let r = this.options.extensions.timeAt(t) ?? this.options.extensions.candles().at(-1)?.time ?? 0;
				this.options.events().onAlertPlus?.({
					time: r,
					price: e,
					x: t,
					y: n
				});
			},
			onRemove: (e) => this.options.events().onAlertRemove?.(e),
			onMove: (e, t) => this.options.events().onAlertMove?.(e, t),
			onSelect: (e) => this.options.events().onAlertSelect?.(e),
			labelText: (e) => {
				let t = this.options.events().alertLabel;
				return t ? t(e) : `Alert ${e.price.toFixed(this.options.state().precision)}`;
			}
		};
	}
}, nr = (e) => new h(e), rr = 32;
function ir(e, t) {
	let n = [e.x, t.x], r = [e.y, t.y], i = e.x <= t.x == e.y <= t.y, a = n.flatMap((e, t) => r.map((n, r) => ({
		x: e,
		y: n,
		moves: {
			time: t,
			price: r
		},
		shape: "circle",
		cursor: t === r === i ? "nwse-resize" : "nesw-resize"
	}))), o = Math.abs(e.y - t.y) < rr ? [] : n.map((n, r) => ({
		x: n,
		y: (e.y + t.y) / 2,
		moves: {
			time: r,
			price: null
		},
		shape: "square",
		cursor: "ew-resize"
	})), s = Math.abs(e.x - t.x) < rr ? [] : r.map((n, r) => ({
		x: (e.x + t.x) / 2,
		y: n,
		moves: {
			time: null,
			price: r
		},
		shape: "square",
		cursor: "ns-resize"
	}));
	return [
		...a,
		...o,
		...s
	];
}
function ar(e) {
	let [t, n, r] = e;
	if (!t || !n || !r) return [];
	let i = (t.x + n.x) / 2;
	return [
		{
			...t,
			moves: {
				time: 0,
				price: 0
			},
			shape: "circle",
			cursor: "pointer"
		},
		{
			x: n.x,
			y: t.y,
			moves: {
				time: 1,
				price: null
			},
			shape: "square",
			cursor: "ew-resize"
		},
		{
			x: i,
			y: n.y,
			moves: {
				time: null,
				price: 1
			},
			shape: "square",
			cursor: "ns-resize"
		},
		{
			x: i,
			y: r.y,
			moves: {
				time: null,
				price: 2
			},
			shape: "square",
			cursor: "ns-resize"
		}
	];
}
function or(e, t) {
	if (e === "brush") return [];
	let [n, r] = t;
	return (e === "rectangle" || e === "barsPattern") && n && r ? ir(n, r) : e === "long" || e === "short" ? ar(t) : t.map(({ x: e, y: t }, n) => ({
		x: e,
		y: t,
		moves: {
			time: n,
			price: n
		},
		shape: "circle",
		cursor: "pointer"
	}));
}
// src/drawings/lineText.ts
function sr(e, t) {
	return t.x < e.x || t.x === e.x && t.y > e.y ? [t, e] : [e, t];
}
var cr = {
	left: "right",
	center: "center",
	right: "left"
};
function lr(e, t) {
	let n = e[0], r = e.at(-1);
	if (!n || !r) return null;
	let i = n.x <= r.x ? e : [...e].reverse(), a = i.slice(1).flatMap((e, t) => {
		let n = i[t], r = n ? V(n, e) : 0;
		return n && r > 0 ? [{
			start: n,
			end: e,
			length: r
		}] : [];
	}), o = a.reduce((e, { length: t }) => e + t, 0) / 2, s = 0, c = a.find(({ length: e }) => (s += e) >= o), l = {
		left: a[0],
		center: c,
		right: a.at(-1)
	}[t];
	if (!l) return null;
	let [u, d] = sr(l.start, l.end);
	return {
		from: u,
		to: d,
		align: u === l.start ? t : cr[t]
	};
}
function ur({ kind: e, style: t }, n, { width: r, height: i }) {
	let [a, o, s] = n, c = t.textAlign;
	if (!a) return null;
	let l = (e, t) => {
		let [n, r] = sr(e, t);
		return {
			from: n,
			to: r,
			align: c
		};
	};
	switch (e) {
		case "hline": return l({
			x: 0,
			y: a.y
		}, {
			x: r,
			y: a.y
		});
		case "hray": return a.x < r ? l({
			x: Math.max(a.x, 0),
			y: a.y
		}, {
			x: r,
			y: a.y
		}) : null;
		case "vline": return l({
			x: a.x,
			y: i
		}, {
			x: a.x,
			y: 0
		});
		case "trend":
		case "arrow": return o ? l(a, o) : null;
		case "path": return lr(n, c);
		case "channel": {
			if (!o || !s) return null;
			let { base: e, parallel: n, middle: r } = wn(a, o, s), [i, c] = n[0].y < e[0].y ? [n, e] : [e, n], u = {
				above: i,
				on: r,
				below: c
			}[t.textPosition];
			return l(u[0], u[1]);
		}
		default: return null;
	}
}
function dr({ from: e, to: t, align: n }, r, i) {
	let a = V(e, t) - r;
	return n === "center" || a < 2 * i ? a / 2 : n === "left" ? i : a - i;
}
// src/drawings/DrawingsPrimitive.ts
var W = 6, G = 4.5, fr = "#2962ff", pr = 8, mr = 4, K = "-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif", hr = "#089981", gr = "#f23645", _r = 18, vr = `12px ${K}`, yr = .6, q = 5, J = 15, br = {
	0: "#787b86",
	.236: "#f23645",
	.382: "#ff9800",
	.5: "#4caf50",
	.618: "#089981",
	.786: "#00bcd4",
	1: "#787b86",
	1.618: "#2962ff",
	2.618: "#f23645",
	3.618: "#9c27b0",
	4.236: "#e91e63"
}, xr = (e) => 8 + e * 2;
function Sr(e, t) {
	return e === "above" ? {
		baseline: "bottom",
		y: -t
	} : e === "below" ? {
		baseline: "top",
		y: t
	} : {
		baseline: "middle",
		y: 0
	};
}
function Y(e, t, n = !1) {
	e.beginPath(), t.forEach((t, n) => n === 0 ? e.moveTo(t.x, t.y) : e.lineTo(t.x, t.y)), n && e.closePath();
}
function Cr(e) {
	return y(e.fillColor ?? e.color, e.fillOpacity);
}
function wr(e, t) {
	e.save(), e.fillStyle = Cr(t), e.fill(), e.restore();
}
var Tr = class {
	params = null;
	state = {
		drawings: [],
		preview: null,
		selectedId: null,
		hoveredId: null,
		times: [],
		barSeconds: 3600,
		skipWeekends: !1,
		measureBars: "{count} bars",
		interactive: !0
	};
	axisLabels = /* @__PURE__ */ new Map();
	textBoxes = /* @__PURE__ */ new Map();
	paneView = {
		zOrder: () => "top",
		renderer: () => ({ draw: (e) => this.draw(e) })
	};
	attached(e) {
		this.params = e, this.syncAxisLabels();
	}
	detached() {
		let e = this.params?.series;
		this.axisLabels.forEach((t) => e?.removePriceLine(t)), this.axisLabels.clear(), this.params = null;
	}
	update(e) {
		this.state = {
			...this.state,
			...e
		}, e.drawings && this.syncAxisLabels(), this.params?.requestUpdate();
	}
	current() {
		return this.state;
	}
	setHovered(e) {
		e !== this.state.hoveredId && this.update({ hoveredId: e });
	}
	paneViews() {
		return [this.paneView];
	}
	timeAxisViews() {
		let e = this.params?.chart, t = e?.options().localization.timeFormatter;
		if (!e || !t) return [];
		let n = e.timeScale().width();
		return this.project(this.state.drawings.filter((e) => e.kind === "vline")).flatMap(({ drawing: e, points: [r] }) => {
			let [i] = e.points;
			if (!r || !i || r.x < 0 || r.x > n) return [];
			let { color: a } = e.style;
			return [{
				coordinate: () => r.x,
				text: () => t(E(i.time)),
				textColor: () => x(a),
				backColor: () => a
			}];
		});
	}
	syncAxisLabels() {
		let e = this.params?.series;
		if (!e) return;
		let t = this.state.drawings.flatMap((e) => {
			let t = e.points[0];
			return (e.kind === "hline" || e.kind === "hray") && t ? [{
				id: e.id,
				price: t.price,
				color: e.style.color
			}] : [];
		}), n = new Set(t.map((e) => e.id));
		this.axisLabels.forEach((t, r) => {
			n.has(r) || (e.removePriceLine(t), this.axisLabels.delete(r));
		}), t.forEach(({ id: t, price: n, color: r }) => {
			let i = {
				price: n,
				lineVisible: !1,
				axisLabelVisible: !0,
				axisLabelColor: r,
				axisLabelTextColor: x(r)
			}, a = this.axisLabels.get(t);
			a ? a.applyOptions(i) : this.axisLabels.set(t, e.createPriceLine(i));
		});
	}
	hitTest(e, t) {
		if (!this.state.interactive) return null;
		let n = this.handleHit(e, t);
		if (n) return n;
		let r = {
			x: e,
			y: t
		}, i = null;
		for (let e of this.project(this.state.drawings)) {
			let t = this.hitDistance(e, r);
			t === null || (i?.distance ?? 1e400) <= t || (i = {
				externalId: e.drawing.id,
				zOrder: "top",
				cursorStyle: "pointer",
				distance: t,
				hitTestPriority: 1
			});
		}
		return i;
	}
	handleAt(e, t) {
		if (!this.state.interactive) return null;
		let n = {
			x: e,
			y: t
		};
		for (let { drawing: e, points: t } of this.project(this.state.drawings)) {
			if (e.locked) continue;
			let [r] = or(e.kind, t).filter((e) => V(e, n) <= pr).sort((e, t) => V(e, n) - V(t, n));
			if (r) return {
				id: e.id,
				handle: r
			};
		}
		return null;
	}
	handleHit(e, t) {
		let n = this.handleAt(e, t);
		return n ? {
			externalId: n.id,
			zOrder: "top",
			cursorStyle: n.handle.cursor,
			distance: 0,
			hitTestPriority: 2
		} : null;
	}
	project(e) {
		let t = this.params;
		if (!t) return [];
		let n = t.chart.timeScale(), { times: r, barSeconds: i, skipWeekends: a } = this.state;
		return e.flatMap((e) => {
			let o = [];
			for (let s of e.points) {
				let e = B(r, s.time, i, a), c = e === null ? null : Ot(n, e), l = t.series.priceToCoordinate(s.price);
				if (c === null || l === null) return [];
				o.push({
					x: c,
					y: l
				});
			}
			return [{
				drawing: e,
				points: o
			}];
		});
	}
	priceToY(e) {
		return this.params?.series.priceToCoordinate(e) ?? null;
	}
	draw(e) {
		let { drawings: t, preview: n, selectedId: r, hoveredId: i } = this.state, a = n ? [...t, n] : t;
		e.useMediaCoordinateSpace(({ context: e, mediaSize: t }) => {
			this.project(a).forEach((a) => {
				let o = this.placeLineText(e, a, t);
				e.save(), this.drawOne(e, a, t, o), e.restore(), o && this.drawLineText(e, a.drawing, o), !a.drawing.locked && (a.drawing.id === r || a.drawing.id === i || a.drawing === n && n.id !== "measure") && this.drawHandles(e, a);
			});
		});
	}
	drawOne(e, { drawing: t, points: n }, r, i) {
		let { width: a, height: o } = r, { style: s } = t, c = i && s.textPosition === "on" ? () => this.cutOutText(e, t, i, r) : void 0;
		t.kind !== "channel" && c?.();
		let l = y(s.color, s.opacity);
		e.strokeStyle = l, e.fillStyle = l, e.lineWidth = s.width, e.lineCap = "round", e.lineJoin = "round", e.setLineDash(T(s.dash, s.width));
		let [u, d, f] = n;
		if (u) switch (t.kind) {
			case "hline":
				Y(e, [{
					x: 0,
					y: u.y
				}, {
					x: a,
					y: u.y
				}]), e.stroke();
				return;
			case "hray":
				Y(e, [u, {
					x: Math.max(u.x, a),
					y: u.y
				}]), e.stroke();
				return;
			case "vline":
				Y(e, [{
					x: u.x,
					y: 0
				}, {
					x: u.x,
					y: o
				}]), e.stroke();
				return;
			case "trend":
			case "path":
			case "brush":
				Y(e, n), e.stroke();
				return;
			case "arrow":
				this.drawArrow(e, n);
				return;
			case "rectangle":
			case "triangle":
				if (!d) return;
				Y(e, this.outline(t, n), !0), s.fill && wr(e, s), e.stroke();
				return;
			case "circle":
				if (!d) return;
				e.beginPath(), e.arc(u.x, u.y, V(u, d), 0, Math.PI * 2), s.fill && wr(e, s), e.stroke();
				return;
			case "channel":
				this.drawChannel(e, t, [
					u,
					d,
					f
				], c);
				return;
			case "arrowUp":
			case "arrowDown":
				e.setLineDash([]), Y(e, this.outline(t, n), !0), e.fill();
				return;
			case "text":
				this.drawText(e, t, u);
				return;
			case "fib":
				this.drawFib(e, t, u, d);
				return;
			case "fibExtension":
				this.drawFibExtension(e, t, n, a);
				return;
			case "pitchfork":
				this.drawPitchfork(e, t, n, a);
				return;
			case "barsPattern":
				this.drawBars(e, {
					drawing: t,
					points: n
				}, a);
				return;
			case "measure":
				this.drawMeasure(e, t, u, d);
				return;
			case "long":
			case "short":
				this.drawPosition(e, t, n);
				return;
		}
	}
	patternBars({ drawing: e, points: t }) {
		let n = e.bars ?? [], [r, i] = t;
		return {
			bars: In(n, e.style.barsMode, e.points, t, (e) => this.priceToY(e)),
			spacing: r && i ? Math.abs(i.x - r.x) / Math.max(n.length - 1, 1) : 0
		};
	}
	drawBars(e, t, n) {
		let { bars: r, spacing: i } = this.patternBars(t);
		if (e.setLineDash([]), Fn(t.drawing.style.barsMode)) {
			Y(e, r.map(({ x: e, from: t }) => ({
				x: e,
				y: t
			}))), e.stroke();
			return;
		}
		let a = Math.max(i * yr, 1);
		for (let { x: t, from: i, to: o } of r) t < -a || t > n + a || e.fillRect(t - a / 2, Math.min(i, o), a, Math.max(Math.abs(o - i), 1));
	}
	drawChip(e, t, n, r, i) {
		e.save(), e.setLineDash([]), e.font = vr, e.textBaseline = "middle", e.textAlign = "center";
		let a = Math.max(...t.map((t) => e.measureText(t).width)) + 10, o = t.length * J + q;
		e.fillStyle = i, e.beginPath(), e.roundRect(n - a / 2, r, a, o, 3), e.fill(), e.fillStyle = x(i), t.forEach((t, i) => e.fillText(t, n, r + q / 2 + (i + .5) * J)), e.restore();
	}
	formatPrice(e) {
		return (this.params?.series.priceFormatter().format(e) ?? String(e)).trim();
	}
	barsBetween(e, t) {
		let { times: n, barSeconds: r, skipWeekends: i } = this.state, a = B(n, e.time, r, i), o = B(n, t.time, r, i);
		return a === null || o === null ? 0 : Math.round(o - a);
	}
	drawMeasure(e, t, n, r) {
		let [i, a] = t.points;
		if (!r || !i || !a) return;
		let o = Yn(i, a, this.barsBetween(i, a)), s = o.change >= 0 ? hr : gr, c = Math.min(n.x, r.x), l = Math.min(n.y, r.y);
		e.fillStyle = y(s, _r), e.fillRect(c, l, Math.abs(r.x - n.x), Math.abs(r.y - n.y)), e.strokeStyle = s, e.lineWidth = 1, e.setLineDash([]);
		let u = {
			x: (n.x + r.x) / 2,
			y: (n.y + r.y) / 2
		}, d = [[{
			x: n.x,
			y: u.y
		}, {
			x: r.x,
			y: u.y
		}], [{
			x: u.x,
			y: n.y
		}, {
			x: u.x,
			y: r.y
		}]];
		for (let [t, n] of d) {
			if (Y(e, [t, n]), e.stroke(), V(t, n) < 12) continue;
			let [r, i] = En(t, n, 7);
			Y(e, [
				r,
				n,
				i
			]), e.stroke();
		}
		let f = Zn(o, (e) => this.formatPrice(e), this.state.measureBars), p = f.length * J + q, m = o.change >= 0;
		this.drawChip(e, f, u.x, m ? l - p - 4 : l + Math.abs(r.y - n.y) + 4, s);
	}
	zone(e, t, n) {
		return [
			{
				x: e.x,
				y: e.y
			},
			{
				x: t.x,
				y: e.y
			},
			{
				x: t.x,
				y: n
			},
			{
				x: e.x,
				y: n
			}
		];
	}
	drawPosition(e, t, [n, r, i]) {
		if (!n || !r || !i) return;
		let a = qn(t.points), o = [{
			y: r.y,
			color: hr,
			kind: "target"
		}, {
			y: i.y,
			color: gr,
			kind: "stop"
		}];
		e.lineWidth = 1, e.setLineDash([]), o.forEach(({ y: i, color: o, kind: s }) => {
			Y(e, this.zone(n, r, i), !0), e.fillStyle = y(o, _r), e.fill(), e.strokeStyle = o, Y(e, [{
				x: n.x,
				y: i
			}, {
				x: r.x,
				y: i
			}]), e.stroke();
			let c = t.points[s === "target" ? 1 : 2]?.price ?? 0, l = s === "target" ? a.rewardPercent : a.riskPercent, u = i < n.y ? -1 : 1;
			this.drawChip(e, [`${this.formatPrice(c)} (${l.toFixed(2)}%)`], (n.x + r.x) / 2, u < 0 ? i - J - q - 4 : i + 4, o);
		}), e.strokeStyle = y("#787b86", 100), Y(e, [n, {
			x: r.x,
			y: n.y
		}]), e.stroke();
		let s = r.y < n.y ? -1 : 1;
		this.drawChip(e, [`R:R ${a.ratio.toFixed(2)}`], (n.x + r.x) / 2, s < 0 ? n.y - J - q - 2 : n.y + 2, "#787b86");
	}
	placeLineText(e, { drawing: t, points: n }, r) {
		let { style: i } = t, a = t.text.replace(/\s+/g, " ").trim(), o = a && yn(t.kind) ? ur(t, n, r) : null;
		if (!o) return null;
		let s = `${i.italic ? "italic " : ""}${i.bold ? "bold " : ""}${i.fontSize}px ${K}`;
		e.save(), e.font = s;
		let c = e.measureText(a).width;
		e.restore();
		let l = 8 + (t.kind === "arrow" ? xr(i.width) : 0);
		return {
			label: a,
			font: s,
			width: c,
			origin: o.from,
			angle: Math.atan2(o.to.y - o.from.y, o.to.x - o.from.x),
			start: dr(o, c, l)
		};
	}
	cutOutText(e, { style: t }, n, { width: r, height: i }) {
		let a = t.fontSize * .6, o = new Path2D();
		o.rect(0, 0, r, i);
		let s = new Path2D();
		s.rect(n.start - mr, -a, n.width + 8, 2 * a), o.addPath(s, new DOMMatrix().translate(n.origin.x, n.origin.y).rotate(n.angle * 180 / Math.PI)), e.clip(o, "evenodd");
	}
	drawLineText(e, { style: t }, n) {
		let r = t.width / 2 + mr, { baseline: i, y: a } = Sr(t.textPosition, r);
		e.save(), e.translate(n.origin.x, n.origin.y), e.rotate(n.angle), e.font = n.font, e.textBaseline = i, e.fillStyle = y(t.textColor ?? t.color, t.opacity), e.fillText(n.label, n.start, a), e.restore();
	}
	drawArrow(e, t) {
		let [n, r] = t;
		if (!n || !r) return;
		Y(e, [n, r]), e.stroke();
		let [i, a] = En(n, r, xr(e.lineWidth));
		e.setLineDash([]), Y(e, [
			i,
			r,
			a
		]), e.stroke();
	}
	drawChannel(e, t, [n, r, i], a) {
		if (!n || !r) return;
		let o = wn(n, r, i ?? n);
		t.style.fill && i && (Y(e, [...o.base, ...[...o.parallel].reverse()], !0), wr(e, t.style)), Y(e, o.base), e.stroke(), i && (Y(e, o.parallel), e.stroke(), e.save(), a?.(), e.lineWidth = 1, e.setLineDash([4, 4]), Y(e, o.middle), e.stroke(), e.restore());
	}
	drawText(e, t, n) {
		let { fontSize: r } = t.style, i = (t.text || " ").split("\n"), a = r * 1.25;
		e.font = `${r}px ${K}`, e.textBaseline = "top";
		let o = 0;
		i.forEach((t, r) => {
			e.fillText(t, n.x, n.y + r * a), o = Math.max(o, e.measureText(t).width);
		}), this.textBoxes.set(t.id, {
			a: n,
			b: {
				x: n.x + o,
				y: n.y + i.length * a
			}
		});
	}
	drawFib(e, t, n, r) {
		let [i, a] = t.points;
		if (!r || !i || !a) return;
		let o = Math.min(n.x, r.x), s = Math.max(n.x, r.x), c = Tn(i.price, a.price).flatMap((e) => {
			let t = this.priceToY(e.price);
			return t === null ? [] : [{
				...e,
				y: t
			}];
		});
		c.forEach((n, r) => {
			let i = br[n.level] ?? t.style.color, a = c[r + 1];
			t.style.fill && a && (e.save(), e.globalAlpha = t.style.fillOpacity / 100 / 1.5, e.fillStyle = br[a.level] ?? i, e.fillRect(o, n.y, s - o, a.y - n.y), e.restore()), e.strokeStyle = i, Y(e, [{
				x: o,
				y: n.y
			}, {
				x: s,
				y: n.y
			}]), e.stroke(), e.fillStyle = i, e.font = `11px ${K}`, e.textAlign = "right", e.textBaseline = "middle";
			let l = this.params?.series.priceFormatter().format(n.price);
			e.fillText(`${n.level} (${l ?? ""})`, o - 6, n.y);
		}), e.strokeStyle = t.style.color, e.lineWidth = 1, e.setLineDash([4, 4]), Y(e, [n, r]), e.stroke();
	}
	drawFibExtension(e, t, n, r) {
		let [i, a, o] = n, [s, c, l] = t.points;
		if (!i || !a || !o || !s || !c || !l) return;
		let u = Math.min(i.x, a.x, o.x), d = Math.max(r, u), f = On(s.price, c.price, l.price).flatMap((e) => {
			let t = this.priceToY(e.price);
			return t === null ? [] : [{
				...e,
				y: t
			}];
		});
		f.forEach((n, r) => {
			let i = br[n.level] ?? t.style.color, a = f[r + 1];
			t.style.fill && a && (e.save(), e.globalAlpha = t.style.fillOpacity / 100 / 1.5, e.fillStyle = br[a.level] ?? i, e.fillRect(u, n.y, d - u, a.y - n.y), e.restore()), e.strokeStyle = i, Y(e, [{
				x: u,
				y: n.y
			}, {
				x: d,
				y: n.y
			}]), e.stroke(), e.fillStyle = i, e.font = `11px ${K}`, e.textAlign = "left", e.textBaseline = "bottom";
			let o = this.params?.series.priceFormatter().format(n.price);
			e.fillText(`${n.level} (${o ?? ""})`, u + 4, n.y - 2);
		}), e.strokeStyle = t.style.color, e.lineWidth = 1, e.setLineDash([4, 4]), Y(e, [
			i,
			a,
			o
		]), e.stroke();
	}
	drawPitchfork(e, t, n, r) {
		let [i, a, o] = n;
		if (!i || !a || !o) return;
		let s = kn(i, a, o, r);
		t.style.fill && (e.save(), e.globalAlpha = t.style.fillOpacity / 100, e.fillStyle = t.style.fillColor ?? t.style.color, Y(e, [...s.first, ...[...s.second].reverse()], !0), e.fill(), e.restore()), [
			s.median,
			s.first,
			s.second
		].forEach((t) => {
			Y(e, [...t]), e.stroke();
		}), e.lineWidth = 1, e.setLineDash([4, 4]), Y(e, [a, o]), e.stroke();
	}
	drawHandles(e, { drawing: t, points: n }) {
		e.save(), e.setLineDash([]), e.lineWidth = 1.5, e.strokeStyle = fr, e.fillStyle = "#000000", or(t.kind, n).forEach(({ x: t, y: n, shape: r }) => {
			e.beginPath(), r === "circle" ? e.arc(t, n, G, 0, Math.PI * 2) : e.roundRect(t - G, n - G, 2 * G, 2 * G, 2), e.globalCompositeOperation = "destination-out", e.fill(), e.globalCompositeOperation = "source-over", e.stroke();
		}), e.restore();
	}
	outline(e, t) {
		let [n, r] = t;
		if (!n) return [];
		switch (e.kind) {
			case "rectangle": return r ? [
				n,
				{
					x: r.x,
					y: n.y
				},
				r,
				{
					x: n.x,
					y: r.y
				}
			] : [];
			case "arrowUp": return Dn(n, -1);
			case "arrowDown": return Dn(n, 1);
			default: return t;
		}
	}
	hitDistance({ drawing: e, points: t }, n) {
		let [r, i, a] = t;
		if (!r) return null;
		let o = (e) => e <= W ? e : null;
		switch (e.kind) {
			case "hline": return o(Math.abs(n.y - r.y));
			case "hray": return o(Math.max(Math.abs(n.y - r.y), r.x - n.x));
			case "vline": return o(Math.abs(n.x - r.x));
			case "trend":
			case "path":
			case "brush":
			case "arrow": return o(H(n, t));
			case "fibExtension": return this.fibExtensionHit(e, t, n);
			case "pitchfork": {
				if (!i || !a) return null;
				let t = kn(r, i, a, this.params?.chart.timeScale().width() ?? 0), s = [...t.first, ...[...t.second].reverse()];
				return e.style.fill && U(n, s) ? 0 : o(Math.min(...[
					t.median,
					t.first,
					t.second
				].map((e) => H(n, [...e]))));
			}
			case "rectangle":
			case "triangle": {
				let r = this.outline(e, t);
				return e.style.fill && U(n, r) ? 0 : o(H(n, r, !0));
			}
			case "circle": {
				if (!i) return null;
				let t = V(n, r), a = V(r, i);
				return e.style.fill && t <= a ? 0 : o(Math.abs(t - a));
			}
			case "channel": {
				if (!i || !a) return null;
				let t = wn(r, i, a), s = [...t.base, ...[...t.parallel].reverse()];
				return e.style.fill && U(n, s) ? 0 : o(Math.min(H(n, t.base), H(n, t.parallel)));
			}
			case "arrowUp":
			case "arrowDown": return U(n, this.outline(e, t)) ? 0 : null;
			case "text": {
				let t = this.textBoxes.get(e.id);
				return t && n.x >= t.a.x && n.x <= t.b.x && n.y >= t.a.y && n.y <= t.b.y ? 0 : null;
			}
			case "fib": return this.fibHit(e, r, i, n);
			case "barsPattern": {
				let { bars: r, spacing: i } = this.patternBars({
					drawing: e,
					points: t
				});
				return Fn(e.style.barsMode) ? o(H(n, r.map(({ x: e, from: t }) => ({
					x: e,
					y: t
				})))) : o(r.map(({ x: e, from: t, to: r }) => Math.max(Math.abs(n.x - e) - i / 2, Math.min(t, r) - n.y, n.y - Math.max(t, r), 0)).reduce((e, t) => Math.min(e, t), 1e400));
			}
			case "measure": {
				if (!i) return null;
				let e = [
					r,
					{
						x: i.x,
						y: r.y
					},
					i,
					{
						x: r.x,
						y: i.y
					}
				];
				return U(n, e) ? 0 : o(H(n, e, !0));
			}
			case "long":
			case "short": {
				if (!i || !a) return null;
				let e = [i.y, a.y].map((e) => {
					let t = this.zone(r, i, e);
					return U(n, t) ? 0 : H(n, t, !0);
				});
				return o(Math.min(...e));
			}
		}
	}
	fibExtensionHit(e, [t, n, r], i) {
		let [a, o, s] = e.points;
		if (!t || !n || !r || !a || !o || !s) return null;
		let c = Math.min(t.x, n.x, r.x);
		if (i.x < c - W) return null;
		let l = On(a.price, o.price, s.price).flatMap((e) => {
			let t = this.priceToY(e.price);
			return t === null ? [] : [t];
		}), u = Math.min(...l.map((e) => Math.abs(i.y - e)));
		return e.style.fill && i.y >= Math.min(...l) && i.y <= Math.max(...l) ? Math.min(u, W) : u <= W ? u : null;
	}
	fibHit(e, t, n, r) {
		let [i, a] = e.points;
		if (!n || !i || !a) return null;
		let o = Math.min(t.x, n.x), s = Math.max(t.x, n.x);
		if (r.x < o - W || r.x > s + W) return null;
		let c = Tn(i.price, a.price).flatMap((e) => {
			let t = this.priceToY(e.price);
			return t === null ? [] : [t];
		}), l = Math.min(...c.map((e) => Math.abs(r.y - e)));
		return e.style.fill && r.y >= Math.min(...c) && r.y <= Math.max(...c) ? Math.min(l, W) : l <= W ? l : null;
	}
}, Er = class {
	options;
	primitive = null;
	detach = null;
	drawings = [];
	selected = null;
	constructor(e) {
		this.options = e;
	}
	sync(e) {
		if (e === (this.primitive !== null)) return;
		if (!e) {
			this.detach?.(), this.detach = null, this.primitive = null;
			return;
		}
		let { extensions: t } = this.options, n = (this.options.createPrimitive ?? Dr)();
		this.primitive = n;
		let r = t.attachPrimitive(n), i = t.onCandles((e, t) => {
			t !== "tick" && this.setTimes(e);
		});
		this.detach = () => {
			i(), r();
		}, this.setTimes(t.candles()), this.refresh(), n.update({
			drawings: this.drawings,
			selectedId: this.selected
		});
	}
	setDrawings(e) {
		this.drawings = e, this.primitive?.update({ drawings: e });
	}
	setSelected(e) {
		this.selected = e, this.primitive?.update({ selectedId: e });
	}
	refresh() {
		let { barSeconds: e, skipWeekends: t } = this.options.state();
		this.primitive?.update({
			barSeconds: e,
			skipWeekends: t
		});
	}
	drawingAt(e, t) {
		let { paneHeight: n, paneWidth: r } = this.options.state();
		return !this.primitive || e < 0 || e > r || t < 0 || t >= n ? null : this.primitive.hitTest(e, t)?.externalId ?? null;
	}
	setTimes(e) {
		this.primitive?.update({ times: e.map((e) => e.time) });
	}
}, Dr = () => new Tr();
// src/core/candleUpdates.ts
function Or(e, t) {
	let { tail: n, prepend: r } = it(e, t);
	return n ? t.length === e.length ? "tick" : "append" : r ? "prepend" : "reset";
}
// src/core/priceSeries.ts
var X = {
	solid: s.Solid,
	dashed: s.Dashed,
	dotted: s.Dotted
}, kr = /* @__PURE__ */ new Set([
	"line",
	"step",
	"lineMarkers",
	"area",
	"baseline"
]), Ar = (e) => e === "candles" || e === "hollow" || e === "footprint", Z = (e) => ({
	time: E(e.time),
	open: e.open,
	high: e.high,
	low: e.low,
	close: e.close
}), jr = (e, t) => ({
	time: E(e.time),
	value: e.volume,
	color: e.close >= e.open ? t.volumeUp : t.volumeDown
});
function Mr(e, t, n) {
	let r = {
		time: E(e.time),
		value: e.close
	};
	if (t !== "columns") return r;
	let i = e.close >= e.open ? n.up : n.down;
	return {
		...r,
		color: b(i, 60)
	};
}
function Nr(e, t, n) {
	return e === "heikinAshi" ? Et(t).map(Z) : e === "bars" ? t.map(Z) : t.map((t) => Mr(t, e, n));
}
var Pr = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t,
	borderUpColor: e,
	borderDownColor: t,
	wickUpColor: e,
	wickDownColor: t
}), Fr = ({ up: e, down: t }) => ({
	topLineColor: e,
	topFillColor1: b(e, 28),
	topFillColor2: b(e, 4),
	bottomLineColor: t,
	bottomFillColor1: b(t, 4),
	bottomFillColor2: b(t, 28)
}), Ir = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t
}), Lr = ({ line: e }) => ({
	lineColor: e,
	topColor: b(e, 28),
	bottomColor: b(e, 2)
}), Rr = ({ line: e }) => ({ color: e });
function zr(e, t) {
	return (n, r) => n.addSeries(o, {
		...Rr(r),
		lineType: e,
		pointMarkersVisible: t
	}, 0);
}
var Br = {
	bars: (e, n) => e.addSeries(t, {
		...Ir(n),
		thinBars: !1
	}, 0),
	heikinAshi: (e, t) => e.addSeries(r, Pr(t), 0),
	area: (t, n) => t.addSeries(e, Lr(n), 0),
	baseline: (e, t, r) => e.addSeries(n, {
		baseValue: {
			type: "price",
			price: nt(r)
		},
		...Fr(t)
	}, 0),
	columns: (e) => e.addSeries(a, {}, 0),
	line: zr(c.Simple, !1),
	lineMarkers: zr(c.Simple, !0),
	step: zr(c.WithSteps, !1)
};
function Vr(e, t, n, r) {
	return (Br[t] ?? zr(c.Simple, !1))(e, n, r);
}
var Hr = {
	bars: Ir,
	heikinAshi: Pr,
	area: Lr,
	baseline: Fr,
	columns: () => ({})
};
function Ur(e, t, n, r) {
	let i = (Hr[t] ?? Rr)(n);
	e.applyOptions(i), t === "columns" && e.setData(Nr(t, r, n));
}
var Wr = class {
	bars = Qe([]);
	previous;
	next(e, t) {
		let n = Qe(e);
		return $e(n, this.bars) || (this.bars = n, this.previous = Et(e.slice(0, -1)).at(-1)), et(this.previous, t);
	}
};
function Gr(e, t, n, r, i) {
	let a = n.at(-1);
	a && (t === "heikinAshi" ? e.update(Z(i.next(n, a))) : t === "bars" ? e.update(Z(a)) : e.update(Mr(a, t, r)));
}
function Kr(e, t, n, r = !0) {
	let i = !Ar(e) || !r, a = e === "hollow" || t.hollow, o = (e) => i ? "transparent" : e;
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
function qr(e, t) {
	return {
		priceLineVisible: e.lastPriceLine,
		priceLineWidth: P(e.lastPriceLineWidth),
		priceLineStyle: X[e.lastPriceLineDash],
		lastValueVisible: e.lastPriceLabel,
		priceLineColor: t
	};
}
function Jr(e, t) {
	return kr.has(e) ? {
		lineWidth: P(t.lineChartWidth),
		lineStyle: X[t.lineChartDash]
	} : {};
}
// src/core/corePrimitives.ts
var Yr = (e, t) => b(e.weekend, t.weekendOpacity), Xr = (e, t) => !e && A(t);
function Zr({ candles: e, timeframeSeconds: t, timeZone: n, skipWeekends: r }) {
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
var Qr = class {
	series;
	weekends = new Qt();
	sessionBreaks = new nn();
	timeLabels = new Ke();
	futureTime = new ft();
	highLow;
	countdown = new dt();
	constructor(e) {
		this.series = e, this.highLow = new ht(e);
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
		let { labels: t, breaks: n, shaded: r } = Zr(e);
		this.timeLabels.update(t), this.countdown.update({ barSeconds: e.timeframeSeconds }), this.sessionBreaks.setBreaks(n.times, n.barSeconds, n.timeZone, n.skipWeekends), this.weekends.setTimes(r, e.timeframeSeconds, e.timeZone);
	}
	setRange(e) {
		this.highLow.setRange(e);
	}
	setFuturePoint(e) {
		this.futureTime.setPoint(e);
	}
	applyPalette(e, t, n) {
		this.sessionBreaks.update({ color: e.sessionBreak }), this.futureTime.setBackground(e.crosshairLabel), this.timeLabels.update({ gridColor: e.grid }), this.weekends.update({ color: Yr(e, n) }), this.highLow.setColor(n.highLowColor ?? e.highLow), this.countdown.update({
			up: t.up,
			down: t.down,
			fixed: e.lastPriceLine
		});
	}
	applyDisplay(e, t) {
		this.highLow.setMode(e.highLowRange), this.highLow.setLine(P(e.highLowWidth), X[e.highLowDash]), this.highLow.setColor(e.highLowColor ?? t.highLow), this.weekends.update({
			visible: e.weekends,
			color: Yr(t, e)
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
function $r(e) {
	return [...e].sort((e, t) => e.time - t.time).map((e) => ({
		...e,
		time: E(e.time)
	}));
}
// src/core/chartOptions.ts
var ei = 86400, ti = {
	normal: l.Normal,
	log: l.Logarithmic,
	percent: l.Percentage
}, ni = 1.5;
function ri(e) {
	let t = {
		width: P(e.crosshairWidth),
		style: X[e.crosshairDash],
		visible: e.crosshair,
		labelVisible: e.crosshair
	};
	return {
		layout: { fontSize: e.fontSize },
		grid: {
			vertLines: { visible: !1 },
			horzLines: {
				visible: e.gridHorizontal,
				style: X[e.gridDash]
			}
		},
		crosshair: {
			mode: e.crosshairMagnet ? i.Magnet : i.Normal,
			vertLine: t,
			horzLine: t
		}
	};
}
function ii(e) {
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
var ai = (e, t) => (/* @__PURE__ */ new Date(C(e, t) * 1e3)).getUTCDay();
function oi(e, t) {
	let { weekdays: n, timeZone: r, timeframeSeconds: i } = t;
	return `${n[ai(e, r)] ?? ""} ${(i < ei ? w : ve)(e, r)}`.trim();
}
// src/core/extensions.ts
var Q = class {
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
}, si = class {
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
function ci(e) {
	let t = !1;
	return () => {
		t || (t = !0, e());
	};
}
// src/core/coreChart.ts
var li = () => ({
	down: new Q(),
	move: new Q(),
	up: new Q(),
	click: new Q(),
	dblclick: new Q()
});
function ui(e, t) {
	let n = 0, r = e.length - 1, i = -1;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2);
		(e[a]?.time ?? 0) <= t ? (i = a, n = a + 1) : r = a - 1;
	}
	return i;
}
function di(e, t) {
	let n = e[ui(e, t)];
	return n?.time === t ? n : null;
}
function fi(e, t) {
	return u(e, {
		autoSize: !0,
		crosshair: { mode: i.Normal },
		timeScale: {
			tickMarkFormatter: () => "",
			barSpacing: ni,
			rightOffset: t * 6 / ni,
			rightBarStaysOnScroll: !0
		},
		rightPriceScale: { scaleMargins: {
			top: .08,
			bottom: .24
		} }
	});
}
function pi(e, t = {}) {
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
function mi(e) {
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
		$(t, "pointerdown", l, !0),
		hi(r, "pointerup", u),
		hi(r, "pointercancel", s),
		...i ? [gi(i, "blur", s)] : [],
		$(t, "pointermove", (e) => c("move", e)),
		$(t, "pointerleave", () => e.pointerLeft()),
		$(t, "click", (e) => c("click", e)),
		$(t, "dblclick", (e) => c("dblclick", e)),
		hi(r, "keydown", f),
		$(t, "wheel", d, {
			capture: !0,
			passive: !1
		})
	];
	return {
		stop: () => p.forEach((e) => e()),
		release: s
	};
}
function $(e, t, n, r) {
	return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
}
function hi(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
function gi(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
// src/core/priceLayer.ts
var _i = class {
	chart;
	look;
	onSeriesChange;
	candleSeries;
	typeSeries = null;
	volume = null;
	primitives = new si();
	roundPrices = new vt();
	roundPricesAttached = !1;
	heikinAshiTail = new Wr();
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
		this.candleSeries.setData(e.map(Z)), this.typeSeries?.setData(Nr(t, e, this.colors())), this.volume?.setData(e.map((e) => jr(e, n)));
	}
	updateTail() {
		let { candles: e, chartType: t, palette: n } = this.look(), r = e.at(-1);
		r && (this.candleSeries.update(Z(r)), this.volume?.update(jr(r, n)), this.typeSeries && Gr(this.typeSeries, t, e, this.colors(), this.heikinAshiTail));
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
		this.candleSeries.applyOptions(Kr(e, t, this.colors(), r));
		let i = qr(t, n.lastPriceLine);
		this.candleSeries.applyOptions(this.typeSeries || !r ? {
			priceLineVisible: !1,
			lastValueVisible: !1
		} : i), this.typeSeries?.applyOptions({
			...i,
			...Jr(e, t),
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
		this.typeSeries && Ur(this.typeSeries, t, this.colors(), e), this.repaintVolume(), this.applyLook();
	}
	repaintVolume() {
		let { candles: e, palette: t } = this.look();
		this.volume?.setData(e.map((e) => jr(e, t)));
	}
	detach() {
		this.primitives.detachAll(), this.roundPricesAttached && this.candleSeries.detachPrimitive(this.roundPrices), this.roundPricesAttached = !1;
	}
	priceFormat() {
		let { precision: e } = this.look();
		return this.roundPricesAttached ? this.roundPrices.format(e) : Ye(e);
	}
	createTypeSeries() {
		let { candles: e, chartType: t } = this.look();
		if (Ar(t)) return null;
		let n = Vr(this.chart, t, this.colors(), e);
		return n.applyOptions({ priceFormat: this.priceFormat() }), n.setData(Nr(t, e, this.colors())), n;
	}
	syncVolume() {
		let { volume: e, candles: t, palette: n } = this.look();
		e !== (this.volume !== null) && (this.volume ? (this.chart.removeSeries(this.volume), this.volume = null) : (this.volume = this.chart.addSeries(a, {
			priceScaleId: "volume",
			priceFormat: { type: "volume" },
			lastValueVisible: !1,
			priceLineVisible: !1
		}, 0), this.applyVolumeMargins(), this.volume.setData(t.map((e) => jr(e, n)))));
	}
}, vi = {
	volume: !0,
	wheelZoom: !0,
	highLow: !0,
	barCountdown: !0,
	roundPrices: !0,
	watermark: null,
	priceAlerts: !1,
	drawings: !1
}, yi = {
	mouseWheel: !1,
	pinch: !0,
	axisPressedMouseMove: !0,
	axisDoubleClickReset: !0
}, bi = .8, xi = (e) => ({
	from: e.from - .5,
	to: e.to + .5
}), Si = (e) => ({
	from: e.from + .5,
	to: e.to - .5
});
function Ci(e, { clientX: t, clientY: n }) {
	let r = e.panes().findIndex((e) => {
		let t = e.getHTMLElement()?.getBoundingClientRect();
		return t !== void 0 && n >= t.top && n < t.bottom;
	});
	if (r < 0) return null;
	let i = e.priceScale("right", r);
	return t < e.chartElement().getBoundingClientRect().right - i.width() ? null : i;
}
function wi(e, t, n) {
	let r = Ci(e, n);
	if (!r) return !1;
	let i = Math.max(-100, Math.min(100, n.deltaY));
	return i !== 0 && t.zoom(r, Math.exp(i * Mt)), !0;
}
function Ti(e, t) {
	let n = e.chartElement(), r = e.timeScale(), i = new St();
	e.applyOptions({
		handleScale: yi,
		timeScale: { fixRightEdge: !1 }
	});
	let a = () => Ht(t.lastIndex(), t.rightOffset()), o = null, s = () => o ?? r.getVisibleLogicalRange(), c = (e) => {
		let t = Si(e);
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
		return Kt(i, t - n.getBoundingClientRect().left - o, a);
	}, u = (e, t) => {
		let n = Bt(e.deltaY, e.deltaMode) * bi / r.options().barSpacing;
		c(Gt({
			from: t.from + n,
			to: t.to + n
		}, a()));
	}, d = (e) => {
		let n = Vt(e);
		if (n === "pan" && e.deltaX !== 0) return !1;
		let r = s(), i = t.lastIndex();
		if (r === null || i < 0 || e.deltaY === 0) return !1;
		let o = xi(r);
		if (n === "pan") return u(e, o), !0;
		let d = n === "zoom-cursor" ? l(e.clientX, o) ?? i : i, f = Bt(e.deltaY, e.deltaMode);
		return c(Wt(o, d, f, {
			min: -.5,
			maxRight: a()
		})), !0;
	}, f = (t) => !wi(e, i, t) && !d(t) ? !1 : (t.preventDefault(), t.stopPropagation(), !0), p = (e) => {
		if (e === null || o !== null || t.lastIndex() < 0) return;
		let n = xi(e), r = Gt(n, a());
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
var Ei = 30, Di = 3, Oi = 56, ki = "trade-chart", Ai = class {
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
	alerts;
	drawings;
	priceLines = [];
	watermark;
	wheel = null;
	autoScale = !0;
	latestVisible = null;
	pointerHandlers = li();
	keyHandlers = new Q();
	wheelHandlers = new Q();
	candleHandlers = new Q();
	crosshairHandlers = new Q();
	seriesHandlers = new Q();
	priceVisible = !0;
	input = {
		stop: () => void 0,
		release: () => void 0
	};
	destroyed = !1;
	constructor(e, t, n = {}) {
		this.container = e, this.events = n, this.palette = t.palette, this.display = {
			...ue,
			...t.display
		}, this.texts = pi(de, t.texts), this.timeZone = t.timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone, this.timeframeSeconds = t.timeframeSeconds, this.precision = t.precision, this.chartType = t.chartType ?? "candles", this.features = {
			...vi,
			...t.features
		}, this.chart = fi(e, this.display.marginRight), this.layer = new _i(this.chart, () => this.priceLook(), (e) => this.seriesHandlers.emit(e)), this.core = new Qr(this.layer.candleSeries), this.markers = d(this.layer.candleSeries, [], { autoScale: !1 }), this.watermark = this.createWatermark(), [this.extensions, this.alerts, this.drawings] = this.createWiring(), this.setUp();
	}
	setCandles(e) {
		let t = this.candles, n = Or(t, e);
		this.candles = e, this.core.setCandles(e), n !== "tick" && this.setClock(), n === "tick" || n === "append" ? this.layer.updateTail() : this.replaceData(t.length, n), this.candleHandlers.emit(e, n), this.reportLatestVisible(this.chart.timeScale().getVisibleLogicalRange()), this.emitLatest();
	}
	setPalette(e) {
		JSON.stringify(e) !== JSON.stringify(this.palette) && (this.palette = e, this.applyPalette(), this.alerts.refresh());
	}
	setDisplay(e) {
		this.display = {
			...this.display,
			...e
		}, "offSessionBars" in e && this.setClock(), this.applyDisplay(), this.alerts.refresh(), this.drawings.refresh(), ("upColor" in e || "downColor" in e) && this.applyPalette();
	}
	setTexts(e) {
		this.texts = pi(this.texts, e), this.applyTexts();
	}
	setTimeZone(e) {
		this.timeZone = e, this.setClock(), this.applyLocalization();
	}
	setTimeframe(e) {
		this.timeframeSeconds = e, this.setClock(), this.drawings.refresh(), this.chart.applyOptions({ timeScale: {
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
		}, this.layer.sync(), this.syncWheel(), this.applyExtras(), this.renderWatermark(), this.alerts.sync(this.features.priceAlerts), this.drawings.sync(this.features.drawings);
	}
	setMarkers(e) {
		this.markers.setMarkers($r(e));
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
			lineStyle: X[e.dash ?? "dashed"],
			lineWidth: P(e.width ?? 1),
			axisLabelVisible: !0
		}));
	}
	setAlerts(e) {
		this.alerts.setAlerts(e);
	}
	setSelectedAlert(e) {
		this.alerts.setSelected(e);
	}
	alertIdAt(e) {
		return this.alerts.alertIdAt(e);
	}
	setDrawings(e) {
		this.drawings.setDrawings(e);
	}
	setSelectedDrawing(e) {
		this.drawings.setSelected(e);
	}
	drawingAt(e, t) {
		return this.drawings.drawingAt(e, t);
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
		let n = Math.max(0, ui(this.candles, e)), r = this.chart.timeScale().getVisibleLogicalRange(), i = r ? (r.to - r.from) / 2 : 50;
		this.chart.timeScale().setVisibleLogicalRange({
			from: n - i,
			to: n + i
		});
	}
	resetView() {
		let e = this.chart.timeScale();
		e.resetTimeScale(), e.applyOptions({ barSpacing: ni }), e.scrollToPosition(this.marginBars(ni), !1), this.setAutoScale(!0);
	}
	showCrosshairAt(e) {
		let t = e === null ? void 0 : this.candles[ui(this.candles, e)];
		t ? this.chart.setCrosshairPosition(t.close, E(t.time), this.layer.candleSeries) : this.chart.clearCrosshairPosition();
	}
	formatCrosshairTime(e, t = this.labelContext()) {
		return oi(e, t);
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
				w(e.time, this.timeZone),
				e.open,
				e.high,
				e.low,
				e.close,
				e.volume
			])
		};
	}
	destroy() {
		this.destroyed || (this.destroyed = !0, this.input.stop(), this.wheel?.detach(), this.wheel = null, this.alerts.sync(!1), this.drawings.sync(!1), this.layer.detach(), this.core.detach(), this.markers.detach(), this.watermark.detach(), [
			...Object.values(this.pointerHandlers),
			this.keyHandlers,
			this.wheelHandlers,
			this.candleHandlers,
			this.crosshairHandlers,
			this.seriesHandlers
		].forEach((e) => e.clear()), this.chart.remove(), this.container.classList.remove(ki));
	}
	setUp() {
		this.container.classList.add(ki), this.input = this.listen(), this.core.attach(this.chart), this.layer.sync(), this.applyPalette(), this.applyDisplay(), this.alerts.sync(this.features.priceAlerts), this.drawings.sync(this.features.drawings), this.layer.rebuild(), this.applyTexts(), this.setTimeframe(this.timeframeSeconds), this.setTimeZone(this.timeZone), this.syncWheel(), this.chart.subscribeCrosshairMove(this.onCrosshairMove), this.chart.timeScale().subscribeVisibleLogicalRangeChange(this.onRange);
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
	createWiring() {
		let e = this.createExtensions();
		return [
			e,
			this.createAlerts(e),
			this.createDrawings(e)
		];
	}
	createAlerts(e) {
		return new tr({
			extensions: e,
			events: () => this.events,
			state: () => ({
				palette: this.palette,
				display: this.display,
				precision: this.precision,
				paneHeight: this.chart.panes()[0]?.getHeight() ?? 0,
				paneWidth: this.chart.timeScale().width()
			})
		});
	}
	createDrawings(e) {
		return new Er({
			extensions: e,
			state: () => ({
				barSeconds: this.timeframeSeconds,
				skipWeekends: this.skipsWeekends(),
				paneHeight: this.chart.panes()[0]?.getHeight() ?? 0,
				paneWidth: this.chart.timeScale().width()
			})
		});
	}
	listen() {
		return mi({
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
		let t = !this.wheel || yi;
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
		return t.setStretchFactor(e), this.chart.panes()[0]?.setStretchFactor(Di), this.core.addGrid(this.chart), {
			index: t.paneIndex(),
			remove: ci(() => {
				this.destroyed || this.chart.removePane(t.paneIndex());
			})
		};
	}
	priceAt(e, t) {
		let n = this.chart.timeScale(), r = this.chart.panes()[0]?.getHeight() ?? 0;
		return e < 0 || t < 0 || e > n.width() || t >= r ? null : this.layer.candleSeries.coordinateToPrice(t);
	}
	timeAt(e) {
		let t = this.chart.timeScale();
		return tt(t.coordinateToTime(e) ?? void 0) ?? rt(this.candles, t.coordinateToLogical(e) ?? void 0, this.timeframeSeconds, this.skipsWeekends());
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
		return Xr(this.display.offSessionBars, this.timeframeSeconds);
	}
	applyPalette() {
		let e = this.palette;
		this.chart.applyOptions(ii(e)), this.core.applyPalette(e, this.layer.colors(), this.display), this.layer.repaint(), this.renderWatermark();
	}
	applyDisplay() {
		let e = this.display;
		this.chart.applyOptions(ri(e)), this.core.applyDisplay(e, this.palette), this.applyScales(e), this.applyExtras(), this.layer.applyLook(), this.renderWatermark();
	}
	applyScales(e) {
		let t = this.chart.priceScale("right"), n = ti[e.scaleMode];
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
		this.chart.applyOptions({ localization: { timeFormatter: (t) => this.formatCrosshairTime(tt(t) ?? 0, e) } });
	}
	renderWatermark() {
		let e = this.features.watermark;
		this.watermark.applyOptions({
			visible: this.display.watermark && e !== null,
			lines: [{
				text: e ?? "",
				color: this.palette.watermark,
				fontSize: Oi
			}]
		});
	}
	syncWheel() {
		this.features.wheelZoom !== (this.wheel !== null) && (this.wheel ? (this.wheel.detach(), this.wheel = null) : this.wheel = Ti(this.chart, {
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
		e && e.from < Ei && this.candles.length > 0 && this.events.onNeedMore?.(), this.reportLatestVisible(e), this.core.setRange(e);
	};
	onCrosshairMove = (e) => {
		this.crosshairHandlers.emit(e), this.showFutureTime(e);
		let t = tt(e.time);
		e.sourceEvent && t !== null && this.events.onCrosshairTime?.(t), t === null || !e.point ? this.emitLatest() : this.events.onCrosshair?.({
			candle: di(this.candles, t),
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
function ji(e) {
	for (let [t, n] of [
		[1e9, "B"],
		[1e6, "M"],
		[1e3, "K"]
	]) if (Math.abs(e) >= t) return `${(e / t).toFixed(2)}${n}`;
	return e.toFixed(2);
}
function Mi(e) {
	return `${e >= 0 ? "+" : ""}${e.toFixed(2)}%`;
}
// src/react/ChartLegend.tsx
var Ni = "-";
function Pi(e) {
	let t = e.value === void 0 ? Ni : e.value.toFixed(e.digits);
	return /* @__PURE__ */ _("span", { children: [
		e.label,
		" ",
		/* @__PURE__ */ g("b", { children: t })
	] });
}
function Fi({ candle: e, precision: t, texts: n, parts: r }) {
	let i = e ? e.close - e.open : 0, a = e?.open ? i / e.open * 100 : 0;
	return /* @__PURE__ */ _("div", {
		className: "legend__ohlc",
		"data-direction": i >= 0 ? "up" : "down",
		children: [
			r.ohlc && /* @__PURE__ */ _(te, { children: [
				/* @__PURE__ */ g(Pi, {
					label: n.open,
					value: e?.open,
					digits: t
				}),
				/* @__PURE__ */ g(Pi, {
					label: n.high,
					value: e?.high,
					digits: t
				}),
				/* @__PURE__ */ g(Pi, {
					label: n.low,
					value: e?.low,
					digits: t
				}),
				/* @__PURE__ */ g(Pi, {
					label: n.close,
					value: e?.close,
					digits: t
				})
			] }),
			r.change && /* @__PURE__ */ g("b", { children: e ? Mi(a) : Ni }),
			r.volume && /* @__PURE__ */ _("span", { children: [
				n.volume,
				" ",
				/* @__PURE__ */ g("b", { children: e ? ji(e.volume) : Ni })
			] })
		]
	});
}
var Ii = {
	ohlc: !0,
	change: !0,
	volume: !0
};
function Li(e) {
	let t = {
		...Ii,
		...e.parts
	};
	return !e.candle || !(t.ohlc || t.change || t.volume) ? null : /* @__PURE__ */ g(Fi, {
		candle: e.candle,
		precision: e.precision,
		texts: e.texts,
		parts: t
	});
}
function Ri(e) {
	return e.title === void 0 && e.instrument === void 0 ? null : /* @__PURE__ */ _("div", {
		className: "legend__title",
		children: [e.title !== void 0 && /* @__PURE__ */ g("strong", { children: e.title }), e.instrument !== void 0 && /* @__PURE__ */ _("span", {
			className: "legend__instrument",
			children: ["· ", e.instrument]
		})]
	});
}
function zi(e) {
	let { collapsed: t } = e, n = t ? e.texts.expand : e.texts.collapse;
	return /* @__PURE__ */ g("div", {
		className: "legend",
		children: /* @__PURE__ */ _("div", {
			className: "legend__head",
			children: [
				/* @__PURE__ */ g(Ri, {
					title: e.title,
					instrument: e.instrument
				}),
				!t && /* @__PURE__ */ g(Fi, {
					candle: e.info.candle ?? e.last,
					precision: e.precision,
					texts: e.texts,
					parts: Ii
				}),
				/* @__PURE__ */ g("button", {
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
var Bi = {
	candle: null,
	time: null
};
function Vi(e) {
	return e === void 0 || e === "dark" ? se.dark : e === "light" ? se.light : e;
}
function Hi(e, t) {
	let [n, r] = re(Bi), [i, a] = re(null), o = ne(t);
	return o.current = t, v(() => {
		let t = e.current;
		if (!t) return;
		let n = o.current, i = new Ai(t, {
			palette: Vi(n.theme),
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
			onAutoScaleChange: (e) => o.current.onAutoScaleChange?.(e),
			onAlertPlus: (e) => o.current.onAlertPlus?.(e),
			onAlertRemove: (e) => o.current.onAlertRemove?.(e),
			onAlertMove: (e, t) => o.current.onAlertMove?.(e, t),
			onAlertSelect: (e) => o.current.onAlertSelect?.(e),
			onAlertEdit: (e) => o.current.onAlertEdit?.(e),
			alertLabel: n.alertLabel ? (e) => o.current.alertLabel?.(e) ?? "" : void 0
		}), s = (n.layers ?? []).map((e) => e(i.extensions));
		return a(i), n.onReady?.(i), () => {
			s.forEach((e) => e()), a(null), i.destroy();
		};
	}, [e]), Ui(i, t), n;
}
function Ui(e, t) {
	v(() => e?.setPalette(Vi(t.theme)), [e, t.theme]), v(() => {
		t.timeZone !== void 0 && e?.setTimeZone(t.timeZone);
	}, [e, t.timeZone]), v(() => e?.setTimeframe(t.timeframe), [e, t.timeframe]), v(() => e?.setPrecision(t.precision), [e, t.precision]), v(() => {
		t.chartType !== void 0 && e?.setChartType(t.chartType);
	}, [e, t.chartType]), v(() => {
		t.display && e?.setDisplay(t.display);
	}, [e, t.display]), v(() => {
		t.texts && e?.setTexts(t.texts);
	}, [e, t.texts]), v(() => {
		t.features && e?.setFeatures(t.features);
	}, [e, t.features]), v(() => e?.setMarkers(t.markers ?? []), [e, t.markers]), v(() => e?.setPriceLines(t.priceLines ?? []), [e, t.priceLines]), v(() => e?.setAlerts(t.alerts ?? []), [e, t.alerts]), v(() => e?.setSelectedAlert(t.selectedAlertId ?? null), [e, t.selectedAlertId]), v(() => e?.setPriceVisible(t.priceVisible ?? !0), [e, t.priceVisible]), v(() => e?.setCandles(t.candles), [e, t.candles]);
}
// src/react/TradeChart.tsx
function Wi(e) {
	let t = ne(null), [n, r] = re(!1), i = Hi(t, e), { candles: a, legend: o } = e, s = a.at(-1) ?? null;
	return /* @__PURE__ */ _("div", {
		className: ["trade-chart-host", e.className].filter(Boolean).join(" "),
		children: [/* @__PURE__ */ g("div", {
			ref: t,
			className: "trade-chart-host__canvas"
		}), o !== !1 && /* @__PURE__ */ g(zi, {
			info: i,
			last: s,
			precision: e.precision,
			texts: {
				...de.legend,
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
var Gi = "0.0.8";
export { on as BARS_MODES, hn as BRUSH_TOLERANCE, dt as BarCountdownPrimitive, se as CHART_PALETTES, wt as CHART_TYPES, Ct as CHART_TYPE_GROUPS, zi as ChartLegend, ee as DARK_ALERT_COLORS, ue as DEFAULT_DISPLAY, vi as DEFAULT_FEATURES, de as DEFAULT_TEXTS, ln as DRAWING_KINDS, mn as FIB_EXTENSION_LEVELS, pn as FIB_LEVELS, qe as FIGURE_SPACE, cn as FIXED_COLOR_KINDS, fn as FONT_SIZES, Ft as FUTURE_SHARE, ft as FutureTimeLabel, le as HIGH_LOW_RANGES, ht as HighLowLines, z as KIND_SPECS, m as LIGHT_ALERT_COLORS, un as LINE_DASHES, dn as LINE_WIDTHS, Li as LegendValues, Nt as MAX_WHEEL_STEP, Pt as MIN_VISIBLE_BARS, sn as OWN_COLOR_KINDS, gn as PATH_MIN_POINTS, jn as PATTERN_MIN_BARS, Bn as POSITION_BARS, St as PriceZoom, vt as RoundPricesPrimitive, nn as SessionBreaksPrimitive, rn as TEXT_ALIGNS, an as TEXT_POSITIONS, Ke as TimeLabels, Wi as TradeChart, Ai as TradeChartCore, h as UserPriceAlerts, Gi as VERSION, Mt as WHEEL_ZOOM, jt as WHEEL_ZOOM_RATE, Qt as WeekendsPrimitive, nt as averageClose, Gn as averageRange, De as barEnd, Ee as barStart, Te as barsAfter, pt as barsInRange, it as candleUpdateKind, Or as candlesKind, Gt as clampRight, Qe as closedBarsOf, b as colorWithOpacity, Jn as constrainPoints, x as contrastText, Mn as copyBars, At as createCrosshairBus, Kt as cursorLogical, T as dashPattern, bn as defaultStyle, xn as dragPoints, rt as extrapolateTime, zn as flipPoints, lt as formatCountdown, w as formatDateTime, Xn as formatDuration, An as fractionalTime, Ht as futureLimit, yn as hasLineText, en as hasSessionBreaks, Et as heikinAshi, A as hidesWeekends, mt as highLow, Tt as isChartType, vn as isDrawingKind, Fn as isLineMode, Wn as isPositionKind, R as isWeekend, ut as labelTextColor, ge as localDayStart, Sn as logicalToTime, Ot as logicalToX, Yn as measureStats, Rn as mirrorPoints, oe as mix, Ln as moveByBars, et as nextHeikinAshi, Je as padPrice, In as placeBars, Kn as positionPoints, qn as positionStats, _t as roundPrices, $e as sameClosedBars, Ye as scaleFormat, tn as sessionBreakIndexes, Qn as snapPrice, He as ticksKey, M as timeAfter, Ve as timeTicks, B as timeToLogical, tt as timeToSeconds, P as toLineWidth, E as toTime, Hi as useTradeChart, Vt as wheelIntent, Bt as wheelPixels, Xt as withoutWeekends, kt as xToLogical, he as zoneOffsetSeconds, Ze as zoomPriceRange, Wt as zoomSpan };
