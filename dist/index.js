"use client";
import { AreaSeries as e, BarSeries as t, BaselineSeries as n, CandlestickSeries as r, CrosshairMode as i, HistogramSeries as a, LineSeries as o, LineStyle as s, LineType as c, PriceScaleMode as l, createChart as u, createSeriesMarkers as d, createTextWatermark as f } from "lightweight-charts";
import { i as p, n as m, r as h, t as g } from "./colors-Bs8PP5JJ.js";
import { Fragment as ee, jsx as _, jsxs as v } from "react/jsx-runtime";
import { useEffect as y, useId as te, useRef as ne, useState as b } from "react";
// src/palette.ts
var re = (e) => [
	1,
	3,
	5
].map((t) => Number.parseInt(e.slice(t, t + 2), 16)), ie = (e) => `#${e.map((e) => Math.round(e).toString(16).padStart(2, "0")).join("")}`;
function ae(e, t) {
	let n = t > 0 ? 255 : 0, r = Math.abs(t);
	return ie(re(e).map((e) => e + (n - e) * r));
}
function x(e, t) {
	let [n, r, i] = re(e);
	return `rgba(${n}, ${r}, ${i}, ${Math.max(0, Math.min(100, t)) / 100})`;
}
function S(e, t) {
	let n = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(e);
	if (!n) return x(e, t);
	let [, r, i, a, o = "1"] = n, s = Number(o) * Math.max(0, Math.min(100, t)) / 100;
	return `rgba(${r}, ${i}, ${a}, ${Number(s.toFixed(3))})`;
}
var oe = {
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
function se(e) {
	let [t = 0, n = 0, r = 0] = re(e).map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function C(e) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) return "#ffffff";
	let t = se(e), n = 1.05 / (t + .05);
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
	lineChartDash: "solid",
	alertLines: !0,
	alertLineWidth: 1,
	alertLineDash: "dashed",
	alertInput: !0,
	drawingMagnet: !1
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
	measureBars: "{count} bars",
	legend: {
		open: "O",
		high: "H",
		low: "L",
		close: "C",
		volume: "Vol",
		change: "Chg",
		collapse: "Collapse legend",
		expand: "Expand legend",
		show: "Show",
		hide: "Hide",
		settings: "Settings",
		remove: "Remove"
	}
}, w = (e) => e, T = 86400, E = (e) => String(e).padStart(2, "0"), de = /* @__PURE__ */ new Map();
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
function D(e, t) {
	let { year: n, month: r, day: i, hour: a, minute: o } = fe(e, t);
	return Date.UTC(n, r - 1, i, a, o) / 1e3;
}
function pe(e, t) {
	let n = Math.floor(e / 60) * 60;
	return D(n, t) - n;
}
function me(e, t) {
	let n = D(e, t), r = Math.floor(n / T) * T;
	return r - pe(r - pe(e, t), t);
}
function he(e) {
	let t = /* @__PURE__ */ new Map(), n = (t) => D(t, e) - t;
	return (r) => {
		let i = Math.floor(r / T) * T, a = t.get(i);
		if (a === void 0) {
			let e = n(i);
			a = e === n(i + 86400) ? e : null, t.set(i, a);
		}
		return a === null ? D(r, e) : r + a;
	};
}
function ge(e, t) {
	let { year: n, month: r, day: i } = fe(e, t);
	return `${n}-${E(r)}-${E(i)}`;
}
function _e(e, t) {
	let { hour: n, minute: r } = fe(e, t);
	return `${ge(e, t)} ${E(n)}:${E(r)}`;
}
// src/render/dash.ts
function O(e, t) {
	return e === "dashed" ? [t * 4, t * 3] : e === "dotted" ? [.01, t * 2.5] : [];
}
// src/time/timeframes.ts
var k = 2629746, ve = 7 * T, ye = 4 * T, A = 5 * T;
function be(e) {
	let t = e - ye, n = Math.floor(t / ve);
	return n * A + Math.min(t - n * ve, A);
}
var j = (e) => e >= 2629746 && e % 2629746 == 0, xe = (e) => e <= T;
function Se(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return t.getUTCFullYear() * 12 - 23640 + t.getUTCMonth();
}
function M(e) {
	return Date.UTC(1970, e, 1) / 1e3;
}
function Ce(e) {
	let t = Se(e), n = M(t);
	return t + (e - n) / (M(t + 1) - n);
}
function N(e, t, n, r) {
	if (j(n)) {
		let r = Ce(e) + t * n / k, i = Math.floor(r), a = M(i);
		return a + (r - i) * (M(i + 1) - a);
	}
	if (!r) return e + t * n;
	let i = be(e) + t * n, a = Math.floor(i / A);
	return ye + a * ve + (i - a * A);
}
function we(e, t, n, r) {
	return j(n) ? (Ce(t) - Ce(e)) * k / n : (r ? be(t) - be(e) : t - e) / n;
}
function Te(e, t) {
	if (j(t)) {
		let n = t / k;
		return M(Math.floor(Se(e) / n) * n);
	}
	let n = t % ve === 0 ? ye : 0;
	return Math.floor((e - n) / t) * t + n;
}
function Ee(e, t) {
	return j(t) ? M(Se(e) + t / k) : e + t;
}
// src/time/timeTicks.ts
var De = 60, Oe = 3600, ke = 30 * T, Ae = 12 * ke, je = 12, Me = [
	...[
		1,
		2,
		5,
		10,
		15,
		30
	].map((e) => e * De),
	...[
		1,
		2,
		3,
		4,
		6,
		12
	].map((e) => e * Oe),
	...[
		1,
		2,
		5,
		7,
		14
	].map((e) => e * T),
	...[
		1,
		2,
		4,
		6
	].map((e) => e * ke),
	...[
		1,
		2,
		5,
		10
	].map((e) => e * Ae)
], P = {
	time: 0,
	day: 1,
	month: 2,
	year: 3
};
function Ne(e) {
	let t = (t) => Math.abs(Math.log(t / e));
	return Me.reduce((e, n) => t(n) < t(e) ? n : e);
}
function Pe(e, t, n) {
	let r = [];
	for (let i = Math.ceil(e / n) * n; i <= t; i += n) r.push(i);
	return r;
}
function Fe(e, t, n, r) {
	let i = new Date(Date.UTC(n, t + 1, 0)).getUTCDate(), a = [];
	for (let t = 0; t < i - r / 2; t += r) a.push(e + t * T);
	return a;
}
function Ie(e, t, n) {
	if (n < 86400) return Pe(e, t, n);
	let r = [], i = /* @__PURE__ */ new Date(e * 1e3), a = i.getUTCFullYear();
	for (let e = i.getUTCMonth();; e += 1) {
		let i = Date.UTC(a, e, 1) / 1e3;
		if (i > t) return r;
		n < ke ? r.push(...Fe(i, e, a, n / T)) : (a * 12 + e) % (n / ke) === 0 && r.push(i);
	}
}
function Le(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return e % 86400 == 0 ? t.getUTCDate() === 1 ? t.getUTCMonth() === 0 ? P.year : P.month : P.day : P.time;
}
function Re({ times: e, barSeconds: t, skipWeekends: n }, r) {
	let i = e.length - 1, a = e[i] ?? 0;
	if (r > a) return i + Math.ceil(we(a, r, t, n));
	let o = 0, s = i;
	for (; o < s;) {
		let t = Math.floor((o + s) / 2);
		(e[t] ?? 0) < r ? o = t + 1 : s = t;
	}
	return o;
}
function ze(e) {
	let { times: t, barSeconds: n, skipWeekends: r, months: i, timeZone: a } = e, o = t.length - 1, s = t[o], c = Math.max(0, Math.ceil(e.from)), l = Math.floor(e.to);
	if (s === void 0 || l < c) return [];
	let u = (e) => t[e] ?? N(s, e - o, n, r), d = (e.to - e.from) * n * (r ? 1.4 : 1), f = Ne(Math.max(n, d / Math.max(1, Math.min(je, e.fits)))), p = D(u(c), a), m = D(u(l), a), h = p - u(c), g = /* @__PURE__ */ new Map();
	return Ie(p, m, f).forEach((t) => {
		if (t < p || t > m) return;
		let n = t - h, r = Re(e, t - (D(n, a) - n)), o = Le(t), s = g.get(r);
		if (r > l || s && s.rank >= o) return;
		let c = _e(u(r), a), d = /* @__PURE__ */ new Date(t * 1e3), f = [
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
var Be = (e) => [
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
].join(), Ve = 60, He = 8, Ue = 6, We = class {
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
			fits: Math.floor(e / Ve)
		}, i = Be(r);
		i !== this.key && (this.key = i, this.ticks = ze(r));
		let a = this.state.times.length - 1, o = t.timeToCoordinate(w(this.state.times[a] ?? 0));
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
			l < 0 || u > t || c.some((e) => l < e.right + He && u > e.left - He) || (c.push({
				left: l,
				right: u
			}), e.fillText(a.text, n, Ue + r / 4 + r / 2));
		});
	}
	drawGrid(e, t, n) {
		let { grid: r, gridColor: i } = this.state;
		r.visible && (e.strokeStyle = i, e.lineWidth = 1, e.setLineDash(O(r.dash, 1)), e.beginPath(), this.visible(t).forEach(({ x: t }) => {
			e.moveTo(Math.round(t) + .5, 0), e.lineTo(Math.round(t) + .5, n);
		}), e.stroke(), e.setLineDash([]));
	}
}, Ge = " ", Ke = (e, t) => ` ${e.toFixed(t)} `;
function qe(e) {
	return {
		type: "custom",
		minMove: 10 ** -e,
		formatter: (t) => Ke(t, e)
	};
}
var Je = 1e4;
function Ye({ from: e, to: t }, n, r) {
	if (!r) {
		let r = (e + t) / 2, i = (t - e) / 2 * n;
		return {
			from: r - i,
			to: r + i
		};
	}
	let i = Math.max(e, t / Je), a = Math.sqrt(i * t), o = Math.min(Math.sqrt(t / i) ** n, Math.sqrt(Je));
	return {
		from: a / o,
		to: a * o
	};
}
function F(e) {
	return e <= 1 ? 1 : e === 2 ? 2 : e === 3 ? 3 : 4;
}
var I = (e) => ({
	length: e.length,
	first: e.length > 1 ? e[0] : void 0,
	last: e.at(-2)
}), Xe = (e, t) => e.length === t.length && e.first === t.first && e.last === t.last;
function Ze(e, t) {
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
function Qe(e) {
	return e.length === 0 ? 0 : e.reduce((e, t) => e + t.close, 0) / e.length;
}
function $e(e, t, n, r = !1) {
	let i = e.at(-1), a = e[0];
	return t === void 0 || !i || !a ? null : t < 0 ? a.time : N(i.time, Math.round(t - (e.length - 1)), n, r);
}
function et(e, t) {
	let n = e[0];
	return {
		tail: n !== void 0 && t[0]?.time === n.time && (t.length === e.length || t.length === e.length + 1),
		prepend: e.length > 0 && t.length > e.length && t.at(-1)?.time === e.at(-1)?.time
	};
}
// src/primitives/barCountdown.ts
var tt = 60, nt = 3600, rt = 5, it = (e) => e.replace(/\d/g, "0"), at = (e) => String(e).padStart(2, "0");
function ot(e) {
	let t = Math.max(0, Math.floor(e));
	if (t >= 86400) return `${Math.floor(t / T)}d ${at(Math.floor(t % T / nt))}h`;
	let n = Math.floor(t / nt), r = `${at(Math.floor(t % nt / tt))}:${at(t % tt)}`;
	return n > 0 ? `${at(n)}:${r}` : r;
}
function st(e) {
	let t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(e), n = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(e), [r, i, a] = t ? t.slice(1, 4).map((e) => Number.parseInt(e, 16)) : n?.slice(1, 4).map(Number) ?? [
		0,
		0,
		0
	];
	return .199 * (r ?? 0) + .687 * (i ?? 0) + .114 * (a ?? 0) > 160 ? "#000000" : "#ffffff";
}
var ct = class {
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
			return e === null ? "" : " " + it(ot(e));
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
		let r = Ee(t.time, n) - Date.now() / 1e3;
		return r < -60 ? null : r;
	}
	draw(e) {
		let { last: t } = this.state, n = this.params, r = this.secondsLeft();
		if (!t || !n || r === null) return;
		let { series: i, chart: a } = n, o = i.priceToCoordinate(t.close);
		if (o === null) return;
		let s = this.state.fixed || (t.close >= t.open ? this.state.up : this.state.down), { fontSize: c, fontFamily: l } = a.options().layout, u = c / 12 * 5, d = c + 2 * (c / 12 * 2.5), f = i.priceFormatter().format(t.close), p = ot(r);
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
		let { y: i, text: a, padding: o, labelHeight: s } = r, c = Math.ceil(e.measureText(r.priceText.replace(/[2-9]/g, "0")).width), l = Math.ceil(e.measureText(it(a)).width), u = e.measureText(" ").width, d = (e) => Math.round((1 + o * 2 + e + rt) * t), f = d(c), p = Math.max(1, Math.floor(n)), m = Math.round(s * n);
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
		e.font = `${l * n}px ${u}`, e.fillStyle = st(c), e.globalAlpha = .75, e.textAlign = "left", e.textBaseline = "middle";
		let d = e.measureText(o), f = ((d.actualBoundingBoxAscent || 0) - (d.actualBoundingBoxDescent || 0)) / 2;
		e.fillText(o, (rt + s + i) * t, a + r / 2 + f);
	}
}, lt = class {
	params = null;
	point = null;
	background = "#4c525e";
	views = [{
		coordinate: () => this.coordinate() ?? 0,
		text: () => this.point?.text ?? "",
		textColor: () => st(this.background),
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
		let t = e.timeToCoordinate(w(this.point.last));
		return t === null ? null : t + this.point.bars * e.options().barSpacing;
	}
};
// src/primitives/highLow.ts
function ut(e, t) {
	if (!t) return e;
	let n = Math.max(0, Math.floor(t.from)), r = Math.min(e.length - 1, Math.ceil(t.to));
	return r < n ? [] : e.slice(n, r + 1);
}
function dt(e) {
	if (e.length === 0) return null;
	let t = -1e400, n = 1e400;
	for (let r of e) t = Math.max(t, r.high), n = Math.min(n, r.low);
	return {
		high: t,
		low: n
	};
}
var ft = class {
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
				e.fillStyle = this.color, e.beginPath(), e.roundRect(c, i - o / 2, s, o, 2), e.fill(), e.fillStyle = C(this.color), e.fillText(r, c + a, i);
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
		let e = dt(this.mode === "visible" ? ut(this.candles, this.range) : this.candles);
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
}, pt = 5;
function mt(e) {
	let t = [...e].sort((e, t) => e - t), n = t.slice(1).map((e, n) => e - (t[n] ?? e)).filter((e) => e > 0);
	if (n.length === 0) return [];
	let r = Math.min(...n), i = 10 ** (Math.floor(Math.log10(r) + 1e-6) + 1);
	return e.filter((e) => Math.abs(e / i - Math.round(e / i)) < 1e-6);
}
var ht = class {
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
			...qe(e),
			tickmarksFormatter: (t) => {
				this.prices = this.showsPrices() ? mt(t) : [];
				let n = new Set(this.prices);
				return t.map((t) => n.has(t) ? "" : Ke(t, e));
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
		let o = Math.round(pt + n / 12 * pt);
		this.prices.forEach((n) => {
			let r = t.series.priceToCoordinate(n);
			if (r === null) return;
			let i = n.toFixed(this.precision), s = e.measureText(i), c = (s.actualBoundingBoxAscent - s.actualBoundingBoxDescent) / 2;
			e.fillText(i, o + a, r + c);
		});
	}
}, gt = 20, _t = ({ from: e, to: t }, n) => {
	let r = (e) => Math.log10(e + 10 ** -n) + n;
	return {
		from: r(e),
		to: r(t)
	};
};
function vt(e, t) {
	e.setVisibleRange(_t(t, gt));
	let n = e.getVisibleRange();
	if (!n) return;
	let r = Math.round(Math.log10(n.to / t.to));
	e.setVisibleRange(_t(t, gt - r));
}
var yt = class {
	last = null;
	zoom(e, t) {
		let { mode: n } = e.options(), r = e.getVisibleRange();
		if (!r || (n === l.Normal && e.setVisibleRange(Ye(r, t, !1)), n !== l.Logarithmic)) return;
		let i = Ye(this.last?.reported.from === r.from && this.last.reported.to === r.to && this.last ? this.last.exact : r, t, !0);
		vt(e, i);
		let a = e.getVisibleRange();
		this.last = a && {
			exact: i,
			reported: a
		};
	}
}, bt = [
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
], xt = bt.flat(), St = (e) => xt.some((t) => t === e);
function Ct(e) {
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
// src/math/format.ts
function wt(e) {
	for (let [t, n] of [
		[1e9, "B"],
		[1e6, "M"],
		[1e3, "K"]
	]) if (Math.abs(e) >= t) return `${(e / t).toFixed(2)}${n}`;
	return e.toFixed(2);
}
function Tt(e) {
	return `${e >= 0 ? "+" : ""}${e.toFixed(2)}%`;
}
function Et(e, t = !1) {
	let n = Math.abs(e), r = e < 0 ? "-" : "", i = (e, t) => `${r}${Number(e.toFixed(+(e < 10)))}${t}`;
	return n >= 1e6 ? i(n / 1e6, "M") : n >= 1e3 ? i(n / 1e3, "K") : n >= 10 ? `${r}${Math.round(n)}` : n >= 1 ? `${r}${Number(n.toFixed(t ? 1 : 2))}` : `${r}${Number(t ? n.toPrecision(2) : n.toFixed(4))}`;
}
// src/math/logicalPosition.ts
var Dt = (e) => e;
function Ot(e, t) {
	let n = e.logicalToCoordinate(Dt(t)), r = e.logicalToCoordinate(Dt(t + 1));
	return n === null || r === null ? null : r - n;
}
function kt(e, t) {
	let n = Math.floor(t), r = e.logicalToCoordinate(Dt(n)), i = Ot(e, n);
	return r === null || i === null ? null : r + (t - n) * i;
}
function At(e, t) {
	let n = e.coordinateToLogical(t);
	if (n === null) return null;
	let r = e.logicalToCoordinate(Dt(n)), i = Ot(e, n);
	return r === null || !i ? null : n + (t - r) / i;
}
// src/math/crosshairBus.ts
function jt() {
	let e = /* @__PURE__ */ new Set();
	return {
		publish: (t, n) => e.forEach((e) => e(t, n)),
		subscribe(t) {
			return e.add(t), () => e.delete(t);
		}
	};
}
// src/wheelZoom.ts
var Mt = .002, Nt = .0015, Pt = 100, Ft = 5, It = .9, Lt = 33, Rt = 400, zt = 30, Bt = .01;
function Vt(e, t) {
	return t === 1 ? e * Lt : t === 2 ? e * Rt : e;
}
function Ht(e) {
	return e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? "pan" : e.metaKey || e.ctrlKey ? "zoom-cursor" : "zoom-last";
}
function Ut(e, t) {
	return (n) => e + Math.max(t, It * n) + .5;
}
function Wt(e, t, n) {
	let r = e, i = t;
	for (let e = 0; e < zt; e += 1) {
		let e = (r + i) / 2;
		n(e) ? r = e : i = e;
	}
	return r;
}
function Gt(e, t, n, r, i = 5) {
	let a = e.to - e.from;
	if (!(a > 0) || !Number.isFinite(t)) return e;
	let o = Math.min(e.to, Math.max(e.from, t)), s = (o - e.from) / a, c = a * Math.exp(n * Mt);
	c = Math.max(c, Math.min(a, i)), c = Math.min(c, Math.max(a, r.maxSpan ?? 1e400));
	let l = Math.min(r.min, e.from);
	s > 0 && (c = Math.min(c, (o - l) / s));
	let u = (t) => o + (1 - s) * t <= Math.max(r.maxRight(t), e.to) + Bt;
	c > a && !u(c) && (c = Wt(a, c, u));
	let d = o - s * c;
	return {
		from: d,
		to: d + c
	};
}
function Kt(e, t) {
	let n = t(e.to - e.from), r = e.to - n;
	return r <= Bt ? e : {
		from: e.from - r,
		to: n
	};
}
function qt(e, t, n) {
	return e.to - (n - 1 - t) * (e.to - e.from) / n;
}
// src/time/weekends.ts
var Jt = 4;
function Yt(e) {
	let t = (Math.floor(e / T) + Jt) % 7;
	return t === 0 || t === 6;
}
function Xt(e, t, n) {
	if (!xe(t)) return [];
	let r = t < 86400 ? he(n) : (e) => e, i = [];
	return e.forEach((e, t) => {
		if (!Yt(r(e))) return;
		let n = i.at(-1);
		n && n[1] === t - 1 ? n[1] = t : i.push([t, t]);
	}), i;
}
function Zt(e, t) {
	return xe(t) ? e.filter((e) => !Yt(e.time)) : e;
}
function Qt(e, t, n) {
	let r = e[t], i = e[n];
	return r === void 0 || i === void 0 ? [] : [{
		before: e[t - 1],
		first: r,
		last: i,
		after: e[n + 1]
	}];
}
var $t = class {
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
		let r = Xt(e, t, n);
		this.spans = r.flatMap(([t, n]) => Qt(e, t, n)), this.params?.requestUpdate();
	}
	paneViews() {
		return this.visible ? [this.paneView] : [];
	}
	draw(e, t) {
		let n = this.params?.chart.timeScale();
		if (!n) return;
		let r = n.options().barSpacing / 2, i = (e) => e === void 0 ? null : n.timeToCoordinate(w(e));
		e.fillStyle = this.color, this.spans.forEach((n) => {
			let a = i(n.first), o = i(n.last);
			if (a === null || o === null) return;
			let s = i(n.before), c = i(n.after), l = s === null ? a - r : (s + a) / 2, u = c === null ? o + r : (o + c) / 2;
			e.fillRect(Math.round(l), 0, Math.round(u) - Math.round(l), t);
		});
	}
};
// src/time/sessionBreaks.ts
function en(e) {
	return e < T;
}
function tn(e, t, n, r = !1) {
	if (!en(t)) return [];
	let i = he(n), a = e.map(i), o = (e) => Math.floor(e / T);
	return a.flatMap((e, t) => {
		let n = a[t - 1];
		return n !== void 0 && o(n) !== o(e) && !(r && Yt(e)) ? [t] : [];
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
		n && (e.strokeStyle = this.color, e.lineWidth = this.width, e.setLineDash(O(this.dash, this.width)), e.lineCap = "round", this.pairs.forEach(([r, i]) => {
			let a = n.timeToCoordinate(w(r)), o = n.timeToCoordinate(w(i));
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
], R = {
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
], ln = Object.keys(R).filter(vn), un = [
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
	return typeof e == "string" && e in R;
}
function yn(e) {
	return e !== "text" && R[e].text;
}
function bn(e) {
	return {
		color: _n[e] ?? "#2962ff",
		opacity: 100,
		width: 2,
		dash: "solid",
		fill: R[e].fill,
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
function z(e, t, n, r = !1) {
	let i = e[0], a = e.at(-1);
	if (i === void 0 || a === void 0) return null;
	if (t <= i) return we(i, t, n, r);
	if (t >= a) return e.length - 1 + we(a, t, n, r);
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
	return i === void 0 || a === void 0 ? null : t < 0 ? N(i, t, n, r) : e[t] ?? N(a, t - (e.length - 1), n, r);
}
function B(e, t) {
	return Math.hypot(e.x - t.x, e.y - t.y);
}
function Cn(e, t, n) {
	let r = n.x - t.x, i = n.y - t.y, a = r * r + i * i;
	if (a === 0) return B(e, t);
	let o = Math.max(0, Math.min(1, ((e.x - t.x) * r + (e.y - t.y) * i) / a));
	return B(e, {
		x: t.x + o * r,
		y: t.y + o * i
	});
}
function V(e, t, n = !1) {
	let r = n && t[0] ? [...t, t[0]] : t, i = 1e400;
	for (let t = 1; t < r.length; t += 1) {
		let n = r[t - 1], a = r[t];
		n && a && (i = Math.min(i, Cn(e, n, a)));
	}
	return i;
}
function H(e, t) {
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
function An(e, t) {
	let n = e[0], r = e.at(-1);
	if (!n || !r || e.length < 3) return [...e];
	let i = -1, a = 0;
	for (let t = 1; t < e.length - 1; t += 1) {
		let o = e[t], s = o ? Cn(o, n, r) : 0;
		s > a && (a = s, i = t);
	}
	if (a <= t) return [n, r];
	let o = An(e.slice(0, i + 1), t), s = An(e.slice(i), t);
	return [...o, ...s.slice(1)];
}
function jn(e, t, n, r = !1) {
	let i = Math.floor(t), a = Sn(e, i, n, r), o = Sn(e, i + 1, n, r);
	return a === null || o === null ? null : a + (t - i) * (o - a);
}
// src/drawings/barsPattern.ts
var Mn = 2;
function Nn(e, t, n) {
	let r = Math.min(t, n), i = Math.max(t, n), a = e.filter(({ time: e }) => e >= r && e <= i), o = a[0], s = a.at(-1);
	if (!o || !s || a.length < 2) return null;
	let { high: c, low: l } = Pn(a);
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
function Pn(e) {
	return e.reduce((e, t) => ({
		high: Math.max(e.high, t.high),
		low: Math.min(e.low, t.low)
	}), {
		high: -1e400,
		low: 1e400
	});
}
function Fn(e, t) {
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
var In = (e) => e !== "highLow" && e !== "openClose";
function Ln(e, t, [n, r], [i, a], o) {
	if (!n || !r || !i || !a) return [];
	let { high: s, low: c } = Pn(e), l = (e) => o(n.price + (s === c ? .5 : (s - e) / (s - c)) * (r.price - n.price)), u = (a.x - i.x) / Math.max(e.length - 1, 1);
	return e.flatMap((e, n) => {
		let [r, a] = Fn(e, t).map(l);
		return r == null || a == null ? [] : [{
			x: i.x + n * u,
			from: r,
			to: a
		}];
	});
}
function Rn(e, t, n, r, i, a) {
	let o = (e) => z(r, e, i, a), s = o(t.time), c = o(n.time);
	return e.map((e) => {
		let l = o(e.time);
		return {
			time: (s === null || c === null || l === null ? null : jn(r, l + c - s, i, a)) ?? e.time,
			price: e.price + n.price - t.price
		};
	});
}
var zn = ([e, t]) => e && t ? [{
	time: t.time,
	price: e.price
}, {
	time: e.time,
	price: t.price
}] : [], Bn = ([e, t]) => e && t ? [{
	time: e.time,
	price: t.price
}, {
	time: t.time,
	price: e.price
}] : [], Vn = 20, Hn = 2, Un = 4, Wn = .001, Gn = (e) => e === "long" || e === "short";
function Kn(e, t) {
	let n = e.slice(-14), r = n.reduce((e, t) => e + (t.high - t.low), 0), i = n.length > 0 ? r / n.length : 0;
	return i > 0 ? i : Math.abs(t) * Wn || Wn;
}
function qn(e, t, n, r, i) {
	let a = e === "long" ? 1 : -1;
	return [
		t,
		{
			time: N(t.time, 20, r, i),
			price: t.price + a * Un * n
		},
		{
			time: t.time,
			price: t.price - a * Hn * n
		}
	];
}
function Jn(e) {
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
function Yn(e, t) {
	if (!Gn(e)) return t;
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
function Xn(e, t, n) {
	let r = t.price - e.price;
	return {
		change: r,
		percent: e.price === 0 ? 0 : r / Math.abs(e.price) * 100,
		bars: n,
		seconds: t.time - e.time
	};
}
function Zn(e) {
	let t = Math.floor(Math.abs(e) / 60), n = Math.floor(t / 1440), r = Math.floor(t % 1440 / 60);
	if (n > 0) return r > 0 ? `${n}d ${r}h` : `${n}d`;
	if (r > 0) {
		let e = t % 60;
		return e > 0 ? `${r}h ${e}m` : `${r}h`;
	}
	return `${t}m`;
}
function Qn(e, t, n) {
	let r = e.change >= 0 ? "+" : "-", i = t(Math.abs(e.change)), a = Math.abs(e.percent).toFixed(2), o = n.replace("{count}", String(Math.abs(e.bars)));
	return [`${r}${i} (${r}${a}%)`, `${o}, ${Zn(e.seconds)}`];
}
// src/drawings/magnet.ts
function $n(e, t, n, r) {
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
// src/core/priceSeries.ts
var U = {
	solid: s.Solid,
	dashed: s.Dashed,
	dotted: s.Dotted
}, er = /* @__PURE__ */ new Set([
	"line",
	"step",
	"lineMarkers",
	"area",
	"baseline"
]), tr = (e) => e === "candles" || e === "hollow" || e === "footprint", W = (e) => ({
	time: w(e.time),
	open: e.open,
	high: e.high,
	low: e.low,
	close: e.close
}), nr = (e, t) => ({
	time: w(e.time),
	value: e.volume,
	color: e.close >= e.open ? t.volumeUp : t.volumeDown
});
function rr(e, t, n) {
	let r = {
		time: w(e.time),
		value: e.close
	};
	if (t !== "columns") return r;
	let i = e.close >= e.open ? n.up : n.down;
	return {
		...r,
		color: S(i, 60)
	};
}
function ir(e, t, n) {
	return e === "heikinAshi" ? Ct(t).map(W) : e === "bars" ? t.map(W) : t.map((t) => rr(t, e, n));
}
var ar = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t,
	borderUpColor: e,
	borderDownColor: t,
	wickUpColor: e,
	wickDownColor: t
}), or = ({ up: e, down: t }) => ({
	topLineColor: e,
	topFillColor1: S(e, 28),
	topFillColor2: S(e, 4),
	bottomLineColor: t,
	bottomFillColor1: S(t, 4),
	bottomFillColor2: S(t, 28)
}), sr = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t
}), cr = ({ line: e }) => ({
	lineColor: e,
	topColor: S(e, 28),
	bottomColor: S(e, 2)
}), lr = ({ line: e }) => ({ color: e });
function ur(e, t) {
	return (n, r) => n.addSeries(o, {
		...lr(r),
		lineType: e,
		pointMarkersVisible: t
	}, 0);
}
var dr = {
	bars: (e, n) => e.addSeries(t, {
		...sr(n),
		thinBars: !1
	}, 0),
	heikinAshi: (e, t) => e.addSeries(r, ar(t), 0),
	area: (t, n) => t.addSeries(e, cr(n), 0),
	baseline: (e, t, r) => e.addSeries(n, {
		baseValue: {
			type: "price",
			price: Qe(r)
		},
		...or(t)
	}, 0),
	columns: (e) => e.addSeries(a, {}, 0),
	line: ur(c.Simple, !1),
	lineMarkers: ur(c.Simple, !0),
	step: ur(c.WithSteps, !1)
};
function fr(e, t, n, r) {
	return (dr[t] ?? ur(c.Simple, !1))(e, n, r);
}
var pr = {
	bars: sr,
	heikinAshi: ar,
	area: cr,
	baseline: or,
	columns: () => ({})
};
function mr(e, t, n, r) {
	let i = (pr[t] ?? lr)(n);
	e.applyOptions(i), t === "columns" && e.setData(ir(t, r, n));
}
var hr = class {
	bars = I([]);
	previous;
	next(e, t) {
		let n = I(e);
		return Xe(n, this.bars) || (this.bars = n, this.previous = Ct(e.slice(0, -1)).at(-1)), Ze(this.previous, t);
	}
};
function gr(e, t, n, r, i) {
	let a = n.at(-1);
	a && (t === "heikinAshi" ? e.update(W(i.next(n, a))) : t === "bars" ? e.update(W(a)) : e.update(rr(a, t, r)));
}
function _r(e, t, n, r = !0) {
	let i = !tr(e) || !r, a = e === "hollow" || t.hollow, o = (e) => i ? "transparent" : e;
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
function vr(e, t) {
	return {
		priceLineVisible: e.lastPriceLine,
		priceLineWidth: F(e.lastPriceLineWidth),
		priceLineStyle: U[e.lastPriceLineDash],
		lastValueVisible: e.lastPriceLabel,
		priceLineColor: t
	};
}
function yr(e, t) {
	return er.has(e) ? {
		lineWidth: F(t.lineChartWidth),
		lineStyle: U[t.lineChartDash]
	} : {};
}
// src/core/chartOptions.ts
var br = {
	normal: l.Normal,
	log: l.Logarithmic,
	percent: l.Percentage
}, G = 1.5, xr = 6;
function Sr(e, t) {
	return e * t / 6;
}
function Cr(e) {
	let t = {
		width: F(e.crosshairWidth),
		style: U[e.crosshairDash],
		visible: e.crosshair,
		labelVisible: e.crosshair
	};
	return {
		layout: { fontSize: e.fontSize },
		grid: {
			vertLines: { visible: !1 },
			horzLines: {
				visible: e.gridHorizontal,
				style: U[e.gridDash]
			}
		},
		crosshair: {
			mode: e.crosshairMagnet ? i.Magnet : i.Normal,
			vertLine: t,
			horzLine: t
		}
	};
}
function wr(e) {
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
var Tr = (e, t) => (/* @__PURE__ */ new Date(D(e, t) * 1e3)).getUTCDay();
function Er(e, t) {
	let { weekdays: n, timeZone: r, timeframeSeconds: i } = t;
	return `${n[Tr(e, r)] ?? ""} ${(i < 86400 ? _e : ge)(e, r)}`.trim();
}
// src/core/wheelControl.ts
var Dr = Object.freeze({
	mouseWheel: !1,
	pinch: !0,
	axisPressedMouseMove: !0,
	axisDoubleClickReset: !0
}), Or = .8, kr = (e) => ({
	from: e.from - .5,
	to: e.to + .5
}), Ar = (e) => ({
	from: e.from + .5,
	to: e.to - .5
});
function jr(e) {
	let t = e.timeScale();
	return t.width() / t.options().minBarSpacing;
}
function Mr(e, { clientX: t, clientY: n }) {
	let r = e.panes().findIndex((e) => {
		let t = e.getHTMLElement()?.getBoundingClientRect();
		return t !== void 0 && n >= t.top && n < t.bottom;
	});
	if (r < 0) return null;
	let i = e.priceScale("right", r);
	return t < e.chartElement().getBoundingClientRect().right - i.width() ? null : i;
}
function Nr(e, t, n) {
	let r = Mr(e, n);
	if (!r) return !1;
	let i = Math.max(-100, Math.min(100, n.deltaY));
	return i !== 0 && t.zoom(r, Math.exp(i * Nt)), !0;
}
function Pr(e, t) {
	let n = e.chartElement(), r = e.timeScale(), i = new yt();
	e.applyOptions({
		handleScale: { ...Dr },
		timeScale: { fixRightEdge: !1 }
	});
	let a = () => Ut(t.lastIndex(), t.rightOffset()), o = null, s = () => o ?? r.getVisibleLogicalRange(), c = (e) => {
		let t = Ar(e);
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
		return qt(i, t - n.getBoundingClientRect().left - o, a);
	}, u = (e, t) => {
		let n = Vt(e.deltaY, e.deltaMode) * Or / r.options().barSpacing;
		c(Kt({
			from: t.from + n,
			to: t.to + n
		}, a()));
	}, d = (n) => {
		let r = Ht(n);
		if (r === "pan" && n.deltaX !== 0) return !1;
		let i = s(), o = t.lastIndex();
		if (i === null || o < 0 || n.deltaY === 0) return !1;
		let d = kr(i);
		if (r === "pan") return u(n, d), !0;
		let f = r === "zoom-cursor" ? l(n.clientX, d) ?? o : o, p = Vt(n.deltaY, n.deltaMode), m = {
			min: -.5,
			maxRight: a(),
			maxSpan: jr(e)
		};
		return c(Gt(d, f, p, m)), !0;
	}, f = (t) => !Nr(e, i, t) && !d(t) ? !1 : (t.preventDefault(), t.stopPropagation(), !0), p = (e) => {
		if (e === null || o !== null || t.lastIndex() < 0) return;
		let n = kr(e), r = Kt(n, a());
		r.to !== n.to && c(r);
	};
	return r.subscribeVisibleLogicalRangeChange(p), {
		handle: f,
		detach: () => {
			r.unsubscribeVisibleLogicalRangeChange(p), e.applyOptions({ handleScale: { mouseWheel: !0 } });
		}
	};
}
// src/alerts/alertsFeature.ts
function Fr(e) {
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
		buttonHover: ae(e.crosshairLabel, .15)
	};
}
function Ir(e, t) {
	return t.alertLines ? e.map(({ id: e, price: t }) => ({
		id: e,
		price: t
	})) : [];
}
var Lr = class {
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
		let t = (this.options.createPlugin ?? Rr)(this.pluginOptions());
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
		let { palette: t, display: n } = this.options.state(), r = this.inputEnabled();
		e.setInputEnabled(r), !r && this.held && !this.heldReleased && (this.heldReleased = !0, this.options.extensions.releaseInput()), e.setColors(Fr(t)), e.setLineStyle(n.alertLineWidth, O(n.alertLineDash, n.alertLineWidth)), e.setAlerts(Ir(this.alerts, n));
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
		let e = this.options.inputAllowed?.() ?? !0;
		return this.options.state().display.alertInput && e;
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
}, Rr = (e) => new h(e);
// src/drawings/drawingToolsPreview.ts
function zr(e, t, n, r = "") {
	return {
		id: e,
		kind: t,
		points: n,
		style: bn(t),
		text: t === "text" ? r : "",
		locked: !1
	};
}
var Br = class {
	primitive;
	key = "";
	constructor(e) {
		this.primitive = e;
	}
	show(e) {
		this.key = "", this.primitive()?.update({ preview: e });
	}
	showKeyed(e, t) {
		e !== this.key && (this.key = e, this.primitive()?.update({ preview: t() }));
	}
}, Vr = class {
	options;
	points;
	preview;
	stroke = null;
	constructor(e, t, n) {
		this.options = e, this.points = t, this.preview = n;
	}
	start(e, t) {
		if (!this.points.pointAtCoordinate(e, t)) return !1;
		this.stroke = {
			pixels: [{
				x: e,
				y: t
			}],
			times: this.points.candles().map((e) => e.time)
		};
		let n = this.points.window();
		return n?.addEventListener("pointermove", this.onMove), n?.addEventListener("pointerup", this.onEnd), n?.addEventListener("pointercancel", this.onEnd), n?.addEventListener("blur", this.onEnd), !0;
	}
	end(e) {
		let t = this.stroke;
		t && (this.stroke = null, this.unlisten(), this.options.extensions.releaseInput(), this.preview.show(null), e && Hr(t) && this.add(t));
	}
	add(e) {
		let t = this.points.strokePoints(An(e.pixels, hn), e.times);
		t.length >= 2 && this.options.events().onDrawingAdd?.("brush", t);
	}
	unlisten() {
		let e = this.points.window();
		e?.removeEventListener("pointermove", this.onMove), e?.removeEventListener("pointerup", this.onEnd), e?.removeEventListener("pointercancel", this.onEnd), e?.removeEventListener("blur", this.onEnd);
	}
	onMove = (e) => {
		let t = this.stroke;
		if (!t) return;
		if (e.buttons === 0) {
			this.end(!0);
			return;
		}
		let { x: n, y: r } = this.points.localPoint(e);
		this.points.pointAtCoordinate(n, r) && (t.pixels.push({
			x: n,
			y: r
		}), this.preview.show(zr("preview", "brush", this.points.strokePoints(t.pixels, t.times))));
	};
	onEnd = () => this.end(!0);
};
function Hr({ pixels: e }) {
	let [t] = e;
	return e.some((e) => t !== void 0 && B(t, e) > 1.5);
}
// src/drawings/drawingToolsDrag.ts
function Ur(e, t, n) {
	return e.map((e) => e.id === t ? {
		...e,
		points: n
	} : e);
}
var Wr = class {
	options;
	points;
	drag = null;
	constructor(e, t) {
		this.options = e, this.points = t;
	}
	isDragging() {
		return this.drag !== null;
	}
	press(e, t) {
		let n = this.grabAt(e, t), r = this.points.pointAtCoordinate(e, t);
		if (!n || n.drawing.locked || !r) return !1;
		let { drawing: i } = n;
		return this.start({
			id: i.id,
			handle: n.handle,
			start: r,
			original: i.points,
			points: i.points
		}), this.options.extensions.container.dataset.dragCursor = n.cursor, this.options.events().onDrawingSelect?.(i.id), !0;
	}
	stop() {
		if (!this.drag) return;
		this.drag = null, delete this.options.extensions.container.dataset.dragCursor, this.options.extensions.releaseInput();
		let e = this.points.window();
		e?.removeEventListener("pointermove", this.onMove), e?.removeEventListener("pointerup", this.onEnd), e?.removeEventListener("pointercancel", this.onEnd), e?.removeEventListener("blur", this.onBlur);
	}
	grabAt(e, t) {
		let n = this.options.primitive(), r = n?.handleAt(e, t), i = r ? r.id : n?.hitTest(e, t)?.externalId, a = this.options.drawings().find((e) => e.id === i);
		return a ? r ? {
			drawing: a,
			handle: r.handle.moves,
			cursor: r.handle.cursor
		} : {
			drawing: a,
			handle: null,
			cursor: "grabbing"
		} : null;
	}
	start(e) {
		this.drag = e;
		let t = this.points.window();
		t?.addEventListener("pointermove", this.onMove), t?.addEventListener("pointerup", this.onEnd), t?.addEventListener("pointercancel", this.onEnd), t?.addEventListener("blur", this.onBlur);
	}
	onMove = (e) => {
		let t = this.drag;
		if (!t) return;
		let { x: n, y: r } = this.points.localPoint(e), i = this.points.pointAtCoordinate(n, r);
		if (!i) return;
		let a = t.handle ? this.points.magnetized(i, e) : i, o = this.options.drawings(), s = o.find((e) => e.id === t.id)?.kind, c = this.moved(t, s, a);
		t.points = s ? Yn(s, c) : c, this.options.primitive()?.update({ drawings: Ur(o, t.id, t.points) });
	};
	moved(e, t, n) {
		if (t !== "barsPattern" || e.handle) return xn(e.original, e.handle, e.start, n);
		let { barSeconds: r, skipWeekends: i } = this.options.state(), a = this.points.candles().map((e) => e.time);
		return Rn(e.original, e.start, n, a, r, i);
	}
	onEnd = () => {
		let e = this.drag;
		if (this.stop(), !e) return;
		let t = this.options.drawings(), n = t.some((t) => t.id === e.id);
		e.points === e.original || !n ? this.options.primitive()?.update({ drawings: t }) : (this.options.keepDrawings(Ur(t, e.id, e.points)), this.options.events().onDrawingMove?.(e.id, e.points));
	};
	onBlur = () => {
		this.drag && (this.stop(), this.options.primitive()?.update({ drawings: this.options.drawings() }));
	};
}, Gr = 32;
function Kr(e, t) {
	let n = [e.x, t.x], r = [e.y, t.y], i = e.x <= t.x == e.y <= t.y, a = n.flatMap((e, t) => r.map((n, r) => ({
		x: e,
		y: n,
		moves: {
			time: t,
			price: r
		},
		shape: "circle",
		cursor: t === r === i ? "nwse-resize" : "nesw-resize"
	}))), o = Math.abs(e.y - t.y) < Gr ? [] : n.map((n, r) => ({
		x: n,
		y: (e.y + t.y) / 2,
		moves: {
			time: r,
			price: null
		},
		shape: "square",
		cursor: "ew-resize"
	})), s = Math.abs(e.x - t.x) < Gr ? [] : r.map((n, r) => ({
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
function qr(e) {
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
function Jr(e, t) {
	if (e === "brush") return [];
	let [n, r] = t;
	return (e === "rectangle" || e === "barsPattern") && n && r ? Kr(n, r) : e === "long" || e === "short" ? qr(t) : t.map(({ x: e, y: t }, n) => ({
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
function Yr(e, t) {
	return t.x < e.x || t.x === e.x && t.y > e.y ? [t, e] : [e, t];
}
var Xr = {
	left: "right",
	center: "center",
	right: "left"
};
function Zr(e, t) {
	let n = e[0], r = e.at(-1);
	if (!n || !r) return null;
	let i = n.x <= r.x ? e : [...e].reverse(), a = i.slice(1).flatMap((e, t) => {
		let n = i[t], r = n ? B(n, e) : 0;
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
	let [u, d] = Yr(l.start, l.end);
	return {
		from: u,
		to: d,
		align: u === l.start ? t : Xr[t]
	};
}
function Qr({ kind: e, style: t }, n, { width: r, height: i }) {
	let [a, o, s] = n, c = t.textAlign;
	if (!a) return null;
	let l = (e, t) => {
		let [n, r] = Yr(e, t);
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
		case "path": return Zr(n, c);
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
function $r({ from: e, to: t, align: n }, r, i) {
	let a = B(e, t) - r;
	return n === "center" || a < 2 * i ? a / 2 : n === "left" ? i : a - i;
}
// src/drawings/DrawingsPrimitive.ts
var K = 6, q = 4.5, ei = "#2962ff", ti = 8, ni = 4, J = "-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif", ri = "#089981", ii = "#f23645", ai = 18, oi = `12px ${J}`, si = .6, Y = 5, X = 15, ci = "measure", li = {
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
}, ui = (e) => 8 + e * 2;
function di(e, t) {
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
function Z(e, t, n = !1) {
	e.beginPath(), t.forEach((t, n) => n === 0 ? e.moveTo(t.x, t.y) : e.lineTo(t.x, t.y)), n && e.closePath();
}
function fi(e) {
	return x(e.fillColor ?? e.color, e.fillOpacity);
}
function pi(e, t) {
	e.save(), e.fillStyle = fi(t), e.fill(), e.restore();
}
var mi = class {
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
				text: () => t(w(i.time)),
				textColor: () => C(a),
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
				axisLabelTextColor: C(r)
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
			let [r] = Jr(e.kind, t).filter((e) => B(e, n) <= ti).sort((e, t) => B(e, n) - B(t, n));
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
				let e = z(r, s.time, i, a), c = e === null ? null : kt(n, e), l = t.series.priceToCoordinate(s.price);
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
		let l = x(s.color, s.opacity);
		e.strokeStyle = l, e.fillStyle = l, e.lineWidth = s.width, e.lineCap = "round", e.lineJoin = "round", e.setLineDash(O(s.dash, s.width));
		let [u, d, f] = n;
		if (u) switch (t.kind) {
			case "hline":
				Z(e, [{
					x: 0,
					y: u.y
				}, {
					x: a,
					y: u.y
				}]), e.stroke();
				return;
			case "hray":
				Z(e, [u, {
					x: Math.max(u.x, a),
					y: u.y
				}]), e.stroke();
				return;
			case "vline":
				Z(e, [{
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
				Z(e, n), e.stroke();
				return;
			case "arrow":
				this.drawArrow(e, n);
				return;
			case "rectangle":
			case "triangle":
				if (!d) return;
				Z(e, this.outline(t, n), !0), s.fill && pi(e, s), e.stroke();
				return;
			case "circle":
				if (!d) return;
				e.beginPath(), e.arc(u.x, u.y, B(u, d), 0, Math.PI * 2), s.fill && pi(e, s), e.stroke();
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
				e.setLineDash([]), Z(e, this.outline(t, n), !0), e.fill();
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
			bars: Ln(n, e.style.barsMode, e.points, t, (e) => this.priceToY(e)),
			spacing: r && i ? Math.abs(i.x - r.x) / Math.max(n.length - 1, 1) : 0
		};
	}
	drawBars(e, t, n) {
		let { bars: r, spacing: i } = this.patternBars(t);
		if (e.setLineDash([]), In(t.drawing.style.barsMode)) {
			Z(e, r.map(({ x: e, from: t }) => ({
				x: e,
				y: t
			}))), e.stroke();
			return;
		}
		let a = Math.max(i * si, 1);
		for (let { x: t, from: i, to: o } of r) t < -a || t > n + a || e.fillRect(t - a / 2, Math.min(i, o), a, Math.max(Math.abs(o - i), 1));
	}
	drawChip(e, t, n, r, i) {
		e.save(), e.setLineDash([]), e.font = oi, e.textBaseline = "middle", e.textAlign = "center";
		let a = Math.max(...t.map((t) => e.measureText(t).width)) + 10, o = t.length * X + Y;
		e.fillStyle = i, e.beginPath(), e.roundRect(n - a / 2, r, a, o, 3), e.fill(), e.fillStyle = C(i), t.forEach((t, i) => e.fillText(t, n, r + Y / 2 + (i + .5) * X)), e.restore();
	}
	formatPrice(e) {
		return (this.params?.series.priceFormatter().format(e) ?? String(e)).trim();
	}
	barsBetween(e, t) {
		let { times: n, barSeconds: r, skipWeekends: i } = this.state, a = z(n, e.time, r, i), o = z(n, t.time, r, i);
		return a === null || o === null ? 0 : Math.round(o - a);
	}
	drawMeasure(e, t, n, r) {
		let [i, a] = t.points;
		if (!r || !i || !a) return;
		let o = Xn(i, a, this.barsBetween(i, a)), s = o.change >= 0 ? ri : ii, c = Math.min(n.x, r.x), l = Math.min(n.y, r.y);
		e.fillStyle = x(s, ai), e.fillRect(c, l, Math.abs(r.x - n.x), Math.abs(r.y - n.y)), e.strokeStyle = s, e.lineWidth = 1, e.setLineDash([]);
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
			if (Z(e, [t, n]), e.stroke(), B(t, n) < 12) continue;
			let [r, i] = En(t, n, 7);
			Z(e, [
				r,
				n,
				i
			]), e.stroke();
		}
		let f = Qn(o, (e) => this.formatPrice(e), this.state.measureBars), p = f.length * X + Y, m = o.change >= 0;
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
		let a = Jn(t.points), o = [{
			y: r.y,
			color: ri,
			kind: "target"
		}, {
			y: i.y,
			color: ii,
			kind: "stop"
		}];
		e.lineWidth = 1, e.setLineDash([]), o.forEach(({ y: i, color: o, kind: s }) => {
			Z(e, this.zone(n, r, i), !0), e.fillStyle = x(o, ai), e.fill(), e.strokeStyle = o, Z(e, [{
				x: n.x,
				y: i
			}, {
				x: r.x,
				y: i
			}]), e.stroke();
			let c = t.points[s === "target" ? 1 : 2]?.price ?? 0, l = s === "target" ? a.rewardPercent : a.riskPercent, u = i < n.y ? -1 : 1;
			this.drawChip(e, [`${this.formatPrice(c)} (${l.toFixed(2)}%)`], (n.x + r.x) / 2, u < 0 ? i - X - Y - 4 : i + 4, o);
		}), e.strokeStyle = x("#787b86", 100), Z(e, [n, {
			x: r.x,
			y: n.y
		}]), e.stroke();
		let s = r.y < n.y ? -1 : 1;
		this.drawChip(e, [`R:R ${a.ratio.toFixed(2)}`], (n.x + r.x) / 2, s < 0 ? n.y - X - Y - 2 : n.y + 2, "#787b86");
	}
	placeLineText(e, { drawing: t, points: n }, r) {
		let { style: i } = t, a = t.text.replace(/\s+/g, " ").trim(), o = a && yn(t.kind) ? Qr(t, n, r) : null;
		if (!o) return null;
		let s = `${i.italic ? "italic " : ""}${i.bold ? "bold " : ""}${i.fontSize}px ${J}`;
		e.save(), e.font = s;
		let c = e.measureText(a).width;
		e.restore();
		let l = 8 + (t.kind === "arrow" ? ui(i.width) : 0);
		return {
			label: a,
			font: s,
			width: c,
			origin: o.from,
			angle: Math.atan2(o.to.y - o.from.y, o.to.x - o.from.x),
			start: $r(o, c, l)
		};
	}
	cutOutText(e, { style: t }, n, { width: r, height: i }) {
		let a = t.fontSize * .6, o = new Path2D();
		o.rect(0, 0, r, i);
		let s = new Path2D();
		s.rect(n.start - ni, -a, n.width + 8, 2 * a), o.addPath(s, new DOMMatrix().translate(n.origin.x, n.origin.y).rotate(n.angle * 180 / Math.PI)), e.clip(o, "evenodd");
	}
	drawLineText(e, { style: t }, n) {
		let r = t.width / 2 + ni, { baseline: i, y: a } = di(t.textPosition, r);
		e.save(), e.translate(n.origin.x, n.origin.y), e.rotate(n.angle), e.font = n.font, e.textBaseline = i, e.fillStyle = x(t.textColor ?? t.color, t.opacity), e.fillText(n.label, n.start, a), e.restore();
	}
	drawArrow(e, t) {
		let [n, r] = t;
		if (!n || !r) return;
		Z(e, [n, r]), e.stroke();
		let [i, a] = En(n, r, ui(e.lineWidth));
		e.setLineDash([]), Z(e, [
			i,
			r,
			a
		]), e.stroke();
	}
	drawChannel(e, t, [n, r, i], a) {
		if (!n || !r) return;
		let o = wn(n, r, i ?? n);
		t.style.fill && i && (Z(e, [...o.base, ...[...o.parallel].reverse()], !0), pi(e, t.style)), Z(e, o.base), e.stroke(), i && (Z(e, o.parallel), e.stroke(), e.save(), a?.(), e.lineWidth = 1, e.setLineDash([4, 4]), Z(e, o.middle), e.stroke(), e.restore());
	}
	drawText(e, t, n) {
		let { fontSize: r } = t.style, i = (t.text || " ").split("\n"), a = r * 1.25;
		e.font = `${r}px ${J}`, e.textBaseline = "top";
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
			let i = li[n.level] ?? t.style.color, a = c[r + 1];
			t.style.fill && a && (e.save(), e.globalAlpha = t.style.fillOpacity / 100 / 1.5, e.fillStyle = li[a.level] ?? i, e.fillRect(o, n.y, s - o, a.y - n.y), e.restore()), e.strokeStyle = i, Z(e, [{
				x: o,
				y: n.y
			}, {
				x: s,
				y: n.y
			}]), e.stroke(), e.fillStyle = i, e.font = `11px ${J}`, e.textAlign = "right", e.textBaseline = "middle";
			let l = this.params?.series.priceFormatter().format(n.price);
			e.fillText(`${n.level} (${l ?? ""})`, o - 6, n.y);
		}), e.strokeStyle = t.style.color, e.lineWidth = 1, e.setLineDash([4, 4]), Z(e, [n, r]), e.stroke();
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
			let i = li[n.level] ?? t.style.color, a = f[r + 1];
			t.style.fill && a && (e.save(), e.globalAlpha = t.style.fillOpacity / 100 / 1.5, e.fillStyle = li[a.level] ?? i, e.fillRect(u, n.y, d - u, a.y - n.y), e.restore()), e.strokeStyle = i, Z(e, [{
				x: u,
				y: n.y
			}, {
				x: d,
				y: n.y
			}]), e.stroke(), e.fillStyle = i, e.font = `11px ${J}`, e.textAlign = "left", e.textBaseline = "bottom";
			let o = this.params?.series.priceFormatter().format(n.price);
			e.fillText(`${n.level} (${o ?? ""})`, u + 4, n.y - 2);
		}), e.strokeStyle = t.style.color, e.lineWidth = 1, e.setLineDash([4, 4]), Z(e, [
			i,
			a,
			o
		]), e.stroke();
	}
	drawPitchfork(e, t, n, r) {
		let [i, a, o] = n;
		if (!i || !a || !o) return;
		let s = kn(i, a, o, r);
		t.style.fill && (e.save(), e.globalAlpha = t.style.fillOpacity / 100, e.fillStyle = t.style.fillColor ?? t.style.color, Z(e, [...s.first, ...[...s.second].reverse()], !0), e.fill(), e.restore()), [
			s.median,
			s.first,
			s.second
		].forEach((t) => {
			Z(e, [...t]), e.stroke();
		}), e.lineWidth = 1, e.setLineDash([4, 4]), Z(e, [a, o]), e.stroke();
	}
	drawHandles(e, { drawing: t, points: n }) {
		e.save(), e.setLineDash([]), e.lineWidth = 1.5, e.strokeStyle = ei, e.fillStyle = "#000000", Jr(t.kind, n).forEach(({ x: t, y: n, shape: r }) => {
			e.beginPath(), r === "circle" ? e.arc(t, n, q, 0, Math.PI * 2) : e.roundRect(t - q, n - q, 2 * q, 2 * q, 2), e.globalCompositeOperation = "destination-out", e.fill(), e.globalCompositeOperation = "source-over", e.stroke();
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
		let o = (e) => e <= K ? e : null;
		switch (e.kind) {
			case "hline": return o(Math.abs(n.y - r.y));
			case "hray": return o(Math.max(Math.abs(n.y - r.y), r.x - n.x));
			case "vline": return o(Math.abs(n.x - r.x));
			case "trend":
			case "path":
			case "brush":
			case "arrow": return o(V(n, t));
			case "fibExtension": return this.fibExtensionHit(e, t, n);
			case "pitchfork": {
				if (!i || !a) return null;
				let t = kn(r, i, a, this.params?.chart.timeScale().width() ?? 0), s = [...t.first, ...[...t.second].reverse()];
				return e.style.fill && H(n, s) ? 0 : o(Math.min(...[
					t.median,
					t.first,
					t.second
				].map((e) => V(n, [...e]))));
			}
			case "rectangle":
			case "triangle": {
				let r = this.outline(e, t);
				return e.style.fill && H(n, r) ? 0 : o(V(n, r, !0));
			}
			case "circle": {
				if (!i) return null;
				let t = B(n, r), a = B(r, i);
				return e.style.fill && t <= a ? 0 : o(Math.abs(t - a));
			}
			case "channel": {
				if (!i || !a) return null;
				let t = wn(r, i, a), s = [...t.base, ...[...t.parallel].reverse()];
				return e.style.fill && H(n, s) ? 0 : o(Math.min(V(n, t.base), V(n, t.parallel)));
			}
			case "arrowUp":
			case "arrowDown": return H(n, this.outline(e, t)) ? 0 : null;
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
				return In(e.style.barsMode) ? o(V(n, r.map(({ x: e, from: t }) => ({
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
				return H(n, e) ? 0 : o(V(n, e, !0));
			}
			case "long":
			case "short": {
				if (!i || !a) return null;
				let e = [i.y, a.y].map((e) => {
					let t = this.zone(r, i, e);
					return H(n, t) ? 0 : V(n, t, !0);
				});
				return o(Math.min(...e));
			}
		}
	}
	fibExtensionHit(e, [t, n, r], i) {
		let [a, o, s] = e.points;
		if (!t || !n || !r || !a || !o || !s) return null;
		let c = Math.min(t.x, n.x, r.x);
		if (i.x < c - K) return null;
		let l = On(a.price, o.price, s.price).flatMap((e) => {
			let t = this.priceToY(e.price);
			return t === null ? [] : [t];
		}), u = Math.min(...l.map((e) => Math.abs(i.y - e)));
		return e.style.fill && i.y >= Math.min(...l) && i.y <= Math.max(...l) ? Math.min(u, K) : u <= K ? u : null;
	}
	fibHit(e, t, n, r) {
		let [i, a] = e.points;
		if (!n || !i || !a) return null;
		let o = Math.min(t.x, n.x), s = Math.max(t.x, n.x);
		if (r.x < o - K || r.x > s + K) return null;
		let c = Tn(i.price, a.price).flatMap((e) => {
			let t = this.priceToY(e.price);
			return t === null ? [] : [t];
		}), l = Math.min(...c.map((e) => Math.abs(r.y - e)));
		return e.style.fill && r.y >= Math.min(...c) && r.y <= Math.max(...c) ? Math.min(l, K) : l <= K ? l : null;
	}
}, hi = class {
	options;
	measure = null;
	constructor(e) {
		this.options = e;
	}
	following() {
		return this.measure !== null && !this.measure.fixed;
	}
	clear() {
		this.measure && (this.set(null), this.options.preview.show(null));
	}
	click(e, t) {
		let n = this.measure;
		if (e.shiftKey || n && !n.fixed) {
			let r = this.options.points.magnetized(t, e);
			return !n || n.fixed ? this.set({
				a: r,
				b: r,
				fixed: !1
			}) : this.set({
				a: n.a,
				b: r,
				fixed: !0
			}), this.show(), !0;
		}
		return this.clear(), !1;
	}
	follow(e) {
		if (!this.measure || this.measure.fixed) return;
		let { points: t } = this.options, n = t.pointAt(e);
		n && (this.measure = {
			...this.measure,
			b: t.magnetized(n, e.sourceEvent)
		}, this.show());
	}
	set(e) {
		this.measure = e;
		let { dataset: t } = this.options.container;
		e ? t.measure = e.fixed ? "fixed" : "following" : delete t.measure, this.options.changed();
	}
	show() {
		this.measure && this.options.preview.show(zr(ci, "measure", [this.measure.a, this.measure.b]));
	}
}, gi = 6, _i = class {
	options;
	pending = [];
	constructor(e) {
		this.options = e;
	}
	add(e, t) {
		if (this.closesPath(e, t)) {
			this.pending.length >= 2 && this.complete(e);
			return;
		}
		let n = this.pending.at(-1);
		if (e === "barsPattern" && n && !this.copiedBars([n, t])) return;
		this.pending = [...this.pending, t];
		let r = vi(e);
		r !== null && this.pending.length >= r ? this.complete(e) : (this.options.tools.events().onPendingChange?.(this.pending.length), this.showPreview(this.pending));
	}
	finish() {
		this.options.tool() === "path" && this.pending.length >= 2 && this.complete("path");
	}
	drop(e) {
		this.options.preview.show(null), this.pending.length > 0 && (this.pending = [], e && this.options.tools.events().onPendingChange?.(0));
	}
	follow(e) {
		if (this.pending.length === 0) return;
		let { points: t } = this.options, n = t.pointAt(e);
		this.showPreview(n ? [...this.pending, t.magnetized(n, e.sourceEvent)] : this.pending);
	}
	closesPath(e, t) {
		let n = this.pending.at(-1);
		return vi(e) === null && n !== void 0 && this.isSamePoint(n, t);
	}
	isSamePoint(e, t) {
		let n = this.options.points.priceY(e.price), r = this.options.points.priceY(t.price);
		return e.time === t.time && n !== null && r !== null && Math.abs(n - r) < gi;
	}
	copiedBars([e, t]) {
		return e && t ? Nn(this.options.points.candles(), e.time, t.time) : null;
	}
	complete(e) {
		let t = this.options.tools.events(), n = e === "barsPattern" ? this.copiedBars(this.pending) : null;
		if (n) {
			this.drop(!0), t.onDrawingAdd?.(e, n.points, n.bars);
			return;
		}
		let r = this.finalPoints(e);
		this.drop(!0), t.onDrawingAdd?.(e, r);
	}
	finalPoints(e) {
		let [t] = this.pending;
		if (!t || !Gn(e)) return this.pending;
		let { barSeconds: n, skipWeekends: r } = this.options.tools.state();
		return qn(e, t, Kn(this.options.points.candles(), t.price), n, r);
	}
	showPreview(e) {
		let t = this.options.tool();
		t !== "cursor" && t !== "alert" && this.options.preview.showKeyed(JSON.stringify(e), () => {
			let n = t === "barsPattern" ? this.copiedBars(e) : null;
			return {
				...zr("preview", t, n?.points ?? e, "…"),
				...n && { bars: n.bars }
			};
		});
	}
};
function vi(e) {
	let t = R[e];
	return t.clicks ?? t.points;
}
// src/drawings/drawingToolsPoints.ts
var yi = 30, bi = class {
	options;
	constructor(e) {
		this.options = e;
	}
	pointAt(e) {
		return !e.point || (e.paneIndex ?? 0) !== 0 ? null : this.pointAtCoordinate(e.point.x, e.point.y);
	}
	pointAtCoordinate(e, t) {
		let { priceAt: n, timeAt: r } = this.options.extensions, i = n(e, t);
		if (i === null) return null;
		let a = r(e);
		return a === null ? null : {
			time: a,
			price: i
		};
	}
	hitAt(e, t) {
		return this.options.extensions.priceAt(e, t) === null ? null : this.options.primitive()?.hitTest(e, t)?.externalId ?? null;
	}
	localPoint(e) {
		let t = this.options.extensions.chart.chartElement().getBoundingClientRect();
		return {
			x: e.clientX - t.left,
			y: e.clientY - t.top
		};
	}
	priceY(e) {
		return this.options.extensions.priceSeries().priceToCoordinate(e);
	}
	candles() {
		return this.options.extensions.candles();
	}
	magnetized(e, t) {
		let n = t?.metaKey === !0 || t?.ctrlKey === !0;
		if (this.options.state().magnet === n) return e;
		let r = this.candleAt(e.time), i = this.priceY(e.price);
		if (!r || i === null) return e;
		let a = $n(e.price, r, (e) => {
			let t = this.priceY(e);
			return t === null ? 1e400 : Math.abs(t - i);
		}, yi);
		return {
			time: e.time,
			price: a
		};
	}
	strokePoints(e, t) {
		let n = this.options.extensions.chart.timeScale(), r = this.options.extensions.priceSeries(), { barSeconds: i, skipWeekends: a } = this.options.state();
		return e.flatMap(({ x: e, y: o }) => {
			let s = At(n, e), c = r.coordinateToPrice(o), l = s === null ? null : jn(t, s, i, a);
			return l === null || c === null ? [] : [{
				time: l,
				price: c
			}];
		});
	}
	window() {
		return this.options.extensions.container.ownerDocument.defaultView;
	}
	candleAt(e) {
		let t = this.candles(), n = 0, r = t.length - 1, i = null;
		for (; n <= r;) {
			let a = Math.floor((n + r) / 2), o = t[a];
			if (!o) break;
			o.time <= e ? (i = o, n = a + 1) : r = a - 1;
		}
		return i && e < Ee(i.time, this.options.state().barSeconds) ? i : null;
	}
}, xi = 4, Si = class {
	options;
	tool = "cursor";
	pressedAt = null;
	pointer = null;
	alertInputValue = !0;
	points;
	pending;
	brush;
	drag;
	measure;
	constructor(e) {
		this.options = e;
		let t = new bi(e);
		this.points = t;
		let n = new Br(() => e.primitive());
		this.pending = new _i({
			tools: e,
			points: t,
			preview: n,
			tool: () => this.tool
		}), this.brush = new Vr(e, t, n), this.drag = new Wr(e, t), this.measure = new hi({
			container: e.extensions.container,
			points: t,
			preview: n,
			changed: () => this.syncAlertInput()
		}), this.listen();
	}
	currentTool() {
		return this.tool;
	}
	setTool(e) {
		this.tool = e, this.options.primitive()?.update({ interactive: e === "cursor" }), this.clearMeasure(), this.syncAlertInput(), this.brush.end(!1), this.cancelPending();
	}
	alertInput() {
		return !this.active() || this.tool === "cursor" && !this.measure.following();
	}
	syncAlertInput() {
		let e = this.alertInput();
		e !== this.alertInputValue && (this.alertInputValue = e, this.options.alertInputChanged());
	}
	isDragging() {
		return this.drag.isDragging();
	}
	reset() {
		this.drag.stop(), this.brush.end(!1), this.clearMeasure(), this.pending.drop(!1);
	}
	finishPending() {
		this.pending.finish();
	}
	cancelPending() {
		this.pending.drop(!0);
	}
	cancelInteraction() {
		this.clearMeasure(), this.cancelPending();
	}
	clearMeasure() {
		this.measure.clear();
	}
	drawAtPointer(e) {
		if (!this.active() || !this.pointer || !this.options.extensions.container.matches(":hover")) return !1;
		let t = this.points.pointAtCoordinate(this.pointer.x, this.pointer.y);
		return t ? (this.cancelPending(), this.options.events().onDrawingAdd?.(e, [this.points.magnetized(t)]), !0) : !1;
	}
	listen() {
		let { onPointer: e, onCrosshairMove: t, onKey: n } = this.options.extensions;
		e("down", (e) => this.active() && this.onPointerDown(e)), e("click", (e) => this.active() && this.onClick(e)), e("dblclick", (e) => this.active() && this.onDoubleClick(e)), e("move", ({ x: e, y: t }) => (this.active() && (this.pointer = {
			x: e,
			y: t
		}), !1)), t((e) => {
			this.active() && this.handleCrosshair(e);
		}), n((e) => (this.active() && e.key === "Escape" && this.cancelInteraction(), !1));
	}
	active() {
		return this.options.primitive() !== null;
	}
	onPointerDown({ x: e, y: t, event: n }) {
		return this.pressedAt = {
			x: n.clientX,
			y: n.clientY
		}, n.button === 0 ? this.tool === "brush" ? this.brush.start(e, t) : this.tool === "cursor" && this.drag.press(e, t) : !1;
	}
	onDoubleClick({ x: e, y: t }) {
		if (this.tool !== "cursor") return !1;
		let n = this.points.hitAt(e, t);
		return n !== null && (this.options.events().onDrawingEdit?.(n), !0);
	}
	onClick({ x: e, y: t, event: n }) {
		let r = this.pressedAt;
		if (this.pressedAt = null, this.tool === "brush") return this.points.pointAtCoordinate(e, t) !== null;
		if (r && Ci(r, n)) return !1;
		let i = this.points.pointAtCoordinate(e, t);
		return i ? this.tool === "cursor" ? this.measure.click(n, i) ? !0 : (this.options.events().onDrawingSelect?.(this.points.hitAt(e, t)), !1) : this.tool === "alert" ? (this.options.events().onAlertAdd?.(i.price), !0) : (this.pending.add(this.tool, this.points.magnetized(i, n)), !0) : !1;
	}
	hoverDrawing({ point: e, paneIndex: t, sourceEvent: n }) {
		if (e && !n) return;
		let r = this.options.primitive(), i = e && (t ?? 0) === 0 ? r?.hitTest(e.x, e.y) : null;
		r?.setHovered(i?.externalId ?? null);
	}
	handleCrosshair(e) {
		this.hoverDrawing(e), this.measure.follow(e), this.pending.follow(e);
	}
};
function Ci(e, t) {
	return Math.hypot(t.clientX - e.x, t.clientY - e.y) > xi;
}
// src/drawings/drawingsFeature.ts
var wi = class {
	options;
	primitive = null;
	detach = null;
	drawings = [];
	selected = null;
	tools;
	constructor(e) {
		this.options = e, this.tools = new Si({
			extensions: e.extensions,
			events: () => e.events(),
			state: () => e.state(),
			primitive: () => this.primitive,
			drawings: () => this.drawings,
			keepDrawings: (e) => this.setDrawings(e),
			alertInputChanged: () => e.alertInputChanged?.()
		});
	}
	sync(e) {
		e !== (this.primitive !== null) && (e ? this.attach() : this.release(), this.tools.syncAlertInput());
	}
	release() {
		this.tools.reset(), this.detach?.(), this.detach = null, this.primitive = null;
	}
	attach() {
		let { extensions: e } = this.options, t = (this.options.createPrimitive ?? Ti)();
		this.primitive = t;
		let n = e.attachPrimitive(t), r = e.onCandles((e, t) => {
			t !== "tick" && this.setTimes(e), t === "reset" && this.tools.clearMeasure();
		});
		this.detach = () => {
			r(), n();
		}, this.setTimes(e.candles()), this.refresh(), t.update({
			drawings: this.drawings,
			selectedId: this.selected,
			interactive: this.tools.currentTool() === "cursor"
		});
	}
	setDrawings(e) {
		this.drawings = e, this.tools.isDragging() || this.primitive?.update({ drawings: e });
	}
	setTool(e) {
		this.tools.setTool(e);
	}
	finishPending() {
		this.tools.finishPending();
	}
	cancelPending() {
		this.tools.cancelPending();
	}
	cancelInteraction() {
		this.tools.cancelInteraction();
	}
	clearMeasure() {
		this.tools.clearMeasure();
	}
	alertInput() {
		return this.tools.alertInput();
	}
	drawAtPointer(e) {
		return this.tools.drawAtPointer(e);
	}
	setSelected(e) {
		this.selected = e, this.primitive?.update({ selectedId: e });
	}
	refresh() {
		let { barSeconds: e, skipWeekends: t, measureBars: n } = this.options.state();
		this.primitive?.update({
			barSeconds: e,
			skipWeekends: t,
			measureBars: n
		});
	}
	drawingAt(e, t) {
		let { paneHeight: n, paneWidth: r } = this.options.state();
		return !this.primitive || e < 0 || e > r || t < 0 || t >= n ? null : this.primitive.hitTest(e, t)?.externalId ?? null;
	}
	setTimes(e) {
		this.primitive?.update({ times: e.map((e) => e.time) });
	}
}, Ti = () => new mi();
// src/compare/compare.ts
function Ei(e, t) {
	let n = [], r = 0, i;
	return t.forEach((a, o) => {
		let s = t[o + 1] ?? 1e400;
		for (let t = e[r]; t && t.time < s;) i = t.close, r += 1, t = e[r];
		i !== void 0 && n.push({
			time: a,
			value: i
		});
	}), n;
}
function Di(e, t, n) {
	let r = t.at(-1)?.close;
	return r !== void 0 && e.at(-1)?.time === n ? {
		time: n,
		value: r
	} : null;
}
function Oi(e, t) {
	let n = 0, r = e.length - 1, i;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2), o = e[a];
		if (!o) break;
		o.time <= t ? (i = o, n = a + 1) : r = a - 1;
	}
	return i;
}
function ki(e, t) {
	let n = 0, r = e.length - 1, i;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2), o = e[a];
		if (!o) break;
		o.time >= t ? (i = o, r = a - 1) : n = a + 1;
	}
	return i;
}
function Ai(e, t, n) {
	let r = t === void 0 ? e[0] : ki(e, t), i = n === null ? e.at(-1) : Oi(e, n);
	return !r || !i || r.value === 0 || i.time < r.time ? null : (i.value / r.value - 1) * 100;
}
function ji(e, t) {
	let n = 0;
	for (; n < e.length;) {
		let r = e[n], i = t[n];
		if (r?.time !== i?.time || r?.value !== i?.value) break;
		n += 1;
	}
	return n;
}
function Mi(e, t) {
	if (t.length < e.length) return null;
	if (e.length === 0) return t.length === 0 ? -1 : null;
	let n = ji(e, t);
	if (n === e.length && t.length === e.length) return -1;
	if (n < e.length - 1) return null;
	let r = e[e.length - 1], i = t[n];
	return r && i && i.time < r.time ? null : n;
}
// src/compare/compareFeature.ts
function Ni(e, t, n) {
	let r = Mi(t, n);
	if (r === null) e.setData(n.map((e) => ({
		time: w(e.time),
		value: e.value
	})));
	else if (!(r < 0)) for (let t of n.slice(r)) e.update({
		time: w(t.time),
		value: t.value
	});
}
var Pi = class {
	options;
	entries = [];
	lines = /* @__PURE__ */ new Map();
	enabled = !1;
	hoveredTime = null;
	constructor(e) {
		this.options = e;
	}
	sync(e) {
		return e !== this.enabled && (this.enabled = e, e ? (this.syncLines(), !0) : (this.clearLines(), this.hoveredTime = null, !0));
	}
	setCompare(e) {
		this.entries = e, this.enabled && this.syncLines();
	}
	candlesChanged(e) {
		if (!this.enabled) return;
		let t = this.options.extensions.candles().at(-1);
		e === "tick" && t ? this.tickLines(t.time) : this.syncLines();
	}
	rangeChanged() {
		this.enabled && this.emit();
	}
	crosshairMoved(e) {
		if (!this.enabled) return;
		let t = L(e.time), n = t !== null && e.point ? t : null;
		n !== this.hoveredTime && (this.hoveredTime = n, this.emit());
	}
	comparedCloses() {
		return [...this.lines].map(([e, t]) => ({
			key: e,
			points: t.points.map((e) => ({ ...e }))
		}));
	}
	chart() {
		return this.options.extensions.chart;
	}
	clearLines() {
		for (let e of this.lines.values()) this.chart().removeSeries(e.series);
		this.lines.clear();
	}
	syncLines() {
		let e = this.entries.filter((e) => !e.hidden), t = new Set(e.map((e) => e.key));
		for (let [e, n] of [...this.lines]) t.has(e) || (this.chart().removeSeries(n.series), this.lines.delete(e));
		let n = this.options.extensions.candles().map(({ time: e }) => e);
		for (let t of e) {
			let e = this.line(t), r = Ei(t.candles, n);
			Ni(e.series, e.points, r), e.points = r;
		}
		this.emit();
	}
	tickLines(e) {
		let t = this.entries.filter((e) => !e.hidden);
		for (let n of t) {
			let t = this.lines.get(n.key), r = t && Di(t.points, n.candles, e);
			if (!t || !r) {
				this.syncLines();
				return;
			}
			t.points.at(-1)?.value !== r.value && (t.series.update({
				time: w(r.time),
				value: r.value
			}), t.points[t.points.length - 1] = r);
		}
		this.emit();
	}
	line(e) {
		let t = this.lines.get(e.key);
		if (t) return t.color !== e.color && (t.series.applyOptions({ color: e.color }), t.color = e.color), t;
		let n = {
			series: this.chart().addSeries(o, {
				color: e.color,
				lineWidth: 2,
				priceLineVisible: !1,
				lastValueVisible: !0
			}),
			color: e.color,
			points: []
		};
		return this.lines.set(e.key, n), n;
	}
	changes() {
		let e = this.options.extensions.candles(), t = this.chart().timeScale().getVisibleLogicalRange(), n = e[Math.min(Math.max(0, Math.floor(t?.from ?? 0)), e.length - 1)]?.time, r = {};
		for (let [e, t] of this.lines) {
			let i = Ai(t.points, n, this.hoveredTime);
			i !== null && (r[e] = i);
		}
		return r;
	}
	emit() {
		this.options.events().onCompareChange?.(this.changes());
	}
};
// src/footprint/rows.ts
function Fi(e, t, n = 14) {
	let r = Math.max(e / n, t), i = 10 ** Math.floor(Math.log10(r)), a = [
		1,
		2,
		2.5,
		5,
		10
	].find((e) => e * i >= r) ?? 10;
	return Math.max(a * i, t);
}
function Ii(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let [r, i] of e.levels) {
		let e = Number((Math.floor(r / t + 1e-9) * t).toFixed(10)), a = n.get(e) ?? {
			buy: 0,
			sell: 0
		};
		n.set(e, {
			buy: a.buy + i.buy,
			sell: a.sell + i.sell
		});
	}
	return n;
}
// src/footprint/FootprintPrimitive.ts
var Li = 14, Ri = 44, zi = 9, Bi = (e) => e.buy + e.sell;
function Vi(e) {
	let t;
	for (let [n, r] of e) (t === void 0 || Bi(r) > Bi(e.get(t) ?? r)) && (t = n);
	return t;
}
var Hi = class {
	params = null;
	state = {
		visible: !1,
		bars: [],
		candles: [],
		tick: .01,
		background: "#ffffff",
		text: "#131722",
		up: "#089981",
		down: "#f23645"
	};
	view = { renderer: () => ({ draw: (e) => this.draw(e) }) };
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
	paneViews() {
		return [this.view];
	}
	draw(e) {
		let { visible: t, bars: n } = this.state, r = this.params;
		if (!t || n.length === 0 || !r) return;
		let { series: i, chart: a } = r, o = i.coordinateToPrice(0), s = i.coordinateToPrice(Li);
		if (o === null || s === null) return;
		let c = Fi(Math.abs(o - s), this.state.tick, 1), l = a.timeScale().options().barSpacing;
		e.useMediaCoordinateSpace(({ context: e, mediaSize: t }) => {
			for (let r of n) {
				let n = a.timeScale().timeToCoordinate(w(r.time));
				n !== null && n >= -l && n <= t.width + l && this.drawBar(e, r, {
					x: n,
					spacing: l,
					step: c
				});
			}
		});
	}
	candleAt(e) {
		let { candles: t } = this.state;
		for (let n = t.length - 1; n >= 0; --n) {
			let r = t[n];
			if (!r || r.time < e) return;
			if (r.time === e) return r;
		}
	}
	fontFamily() {
		return this.params?.chart.options().layout.fontFamily ?? "sans-serif";
	}
	y(e) {
		return this.params?.series.priceToCoordinate(e) ?? null;
	}
	drawBar(e, t, n) {
		let r = Ii(t, n.step);
		if (r.size === 0) return;
		let i = this.candleAt(t.time), a = this.clearSlot(e, r, n, i);
		if (a === null) return;
		let o = n.x - n.spacing / 2 + 1, s = n.spacing - 2, c = Math.max(1, Math.min(6, s * .15));
		i && this.drawCandle(e, i, o, c);
		let l = o + c + 2, u = s - c - 2;
		u <= 2 || (this.drawRows(e, r, n.step, {
			left: l,
			cellsWidth: u
		}), this.drawDelta(e, t, l, u, a));
	}
	clearSlot(e, t, n, r) {
		let i = [...t.keys()], a = Math.max(Math.max(...i) + n.step, r?.high ?? -1e400), o = Math.min(Math.min(...i), r?.low ?? 1e400), s = this.y(a), c = this.y(o);
		return s === null || c === null ? null : (e.fillStyle = this.state.background, e.fillRect(n.x - n.spacing / 2 + 1, s - 1, n.spacing - 2, c - s + 2), c);
	}
	drawRows(e, t, n, r) {
		let i = Math.max(...[...t.values()].map(Bi), 1e-12), a = Vi(t);
		for (let [o, s] of t) {
			let t = this.y(o + n), c = this.y(o);
			t !== null && c !== null && this.drawCell(e, s, {
				left: r.left,
				top: t,
				width: r.cellsWidth,
				height: c - t,
				share: Bi(s) / i,
				control: o === a
			});
		}
	}
	drawCandle(e, t, n, r) {
		let [i, a, o, s] = [
			t.high,
			t.low,
			t.open,
			t.close
		].map((e) => this.y(e));
		if (i === null || a === null || o === null || s === null || i === void 0 || a === void 0 || o === void 0 || s === void 0) return;
		e.fillStyle = t.close >= t.open ? this.state.up : this.state.down;
		let c = n + r / 2;
		e.fillRect(Math.round(c) - .5, i, 1, a - i), e.fillRect(n, Math.min(o, s), r, Math.max(1, Math.abs(s - o)));
	}
	drawCell(e, t, n) {
		let { left: r, top: i, width: a, height: o, share: s, control: c } = n;
		e.globalAlpha = .18 + .42 * s, e.fillStyle = t.buy >= t.sell ? this.state.up : this.state.down, e.fillRect(r, i + .5, a * s, Math.max(1, o - 1)), e.globalAlpha = 1, c && (e.strokeStyle = this.state.text, e.lineWidth = 1, e.strokeRect(r + .5, i + .5, a - 1, o - 1)), a >= Ri && o >= zi && this.drawCellText(e, t, n);
	}
	drawCellText(e, t, n) {
		let { left: r, top: i, width: a, height: o } = n;
		e.fillStyle = this.state.text, e.font = `${Math.min(11, o - 2)}px ${this.fontFamily()}`, e.textAlign = "center", e.textBaseline = "middle", e.fillText(`${Et(t.sell, !0)}×${Et(t.buy, !0)}`, r + a / 2, i + o / 2, a - 4);
	}
	drawDelta(e, t, n, r, i) {
		if (r < Ri) return;
		let a = 0;
		for (let e of t.levels.values()) a += e.buy - e.sell;
		e.fillStyle = a >= 0 ? this.state.up : this.state.down, e.font = `11px ${this.fontFamily()}`, e.textAlign = "center", e.textBaseline = "top", e.fillText(`${a > 0 ? "+" : ""}${Et(a, !0)}`, n + r / 2, i + 4, r - 4);
	}
}, Ui = class {
	options;
	primitive = null;
	detach = null;
	bars = [];
	spacingBefore = null;
	constructor(e) {
		this.options = e;
	}
	sync(e) {
		e !== (this.primitive !== null) && (e ? this.attach() : this.release());
	}
	setBars(e) {
		this.bars = e, this.primitive?.update({ bars: e });
	}
	refresh() {
		let e = this.primitive;
		if (!e) return;
		let { chartType: t, priceVisible: n, precision: r, palette: i } = this.options.state(), a = t === "footprint";
		e.update({
			candles: this.options.extensions.candles(),
			tick: 10 ** -r,
			background: i.background,
			text: i.text,
			up: i.up,
			down: i.down,
			visible: a && n
		}), this.syncSpacing(a);
	}
	syncSpacing(e) {
		let t = this.options.extensions.chart.timeScale();
		e && this.spacingBefore === null ? (this.spacingBefore = t.options().barSpacing, t.applyOptions({ barSpacing: 90 }), t.scrollToPosition(2, !1)) : !e && this.spacingBefore !== null && (t.applyOptions({ barSpacing: this.spacingBefore }), this.spacingBefore = null);
	}
	release() {
		this.syncSpacing(!1), this.detach?.(), this.detach = null, this.primitive = null;
	}
	attach() {
		let e = (this.options.createPrimitive ?? Wi)();
		this.primitive = e, this.detach = this.options.extensions.attachPrimitive(e), e.update({ bars: this.bars }), this.refresh();
	}
}, Wi = () => new Hi();
// src/indicators/indicatorScale.ts
function Gi(e, t) {
	return t.ownScale ? `indicator:${e}:${t.key}` : void 0;
}
function Ki(e, t) {
	return e > 0 || t.ownScale === !0;
}
function qi(e, t, n) {
	let r = I(t);
	return n && Xe(n.bars, r) ? n : {
		bars: r,
		compute: e.tail ? e.tail(t.slice(0, -1)) : null
	};
}
function Ji(e) {
	return e.map((e) => e.points.at(-1) ?? null);
}
function Yi(e, t, n) {
	return e.compute ? e.compute(t).map((e) => e === null ? null : {
		...e,
		time: t.time
	}) : Ji(n());
}
function Xi(e, t, n, r, i) {
	if (!e) return i ? { time: w(n) } : null;
	let a = w(e.time);
	return t === "Histogram" ? {
		time: a,
		value: e.value,
		color: e.color ? r(e.color) : void 0
	} : {
		time: a,
		value: e.value
	};
}
function Zi(e, t) {
	return e.flatMap((e) => e && e.time === t ? [e.value] : []);
}
function Qi(e, t) {
	let n = t.seriesData.get(e);
	return n && "value" in n && typeof n.value == "number" ? n.value : null;
}
function $i(e, t) {
	return e.flatMap((e) => Qi(e, t) ?? []);
}
function ea(e, t) {
	let { point: n } = t;
	if (!n || e.getPane().paneIndex() !== (t.paneIndex ?? 0)) return !1;
	let r = Qi(e, t), i = r === null ? null : e.priceToCoordinate(r);
	return i !== null && Math.abs(i - n.y) <= 6;
}
// src/indicators/seriesData.ts
function ta(e) {
	return (t) => e === void 0 || e === 100 ? t : S(t, e);
}
function na(e, t) {
	let n = new Map(e.points.map((e) => [e.time, e.value]));
	return t.map((e) => {
		let t = n.get(e);
		return t === void 0 ? { time: w(e) } : {
			time: w(e),
			value: t
		};
	});
}
function ra(e, t, n) {
	return e.kind === "histogram" ? e.points.map((e) => ({
		...e,
		color: e.color ? t(e.color) : void 0,
		time: w(e.time)
	})) : n ? na(e, n) : e.points.map((e) => ({
		time: w(e.time),
		value: e.value
	}));
}
// src/indicators/indicatorsFeature.ts
var ia = {
	type: "custom",
	formatter: wt,
	minMove: .01
}, aa = class {
	options;
	indicators = [];
	entries = [];
	panes = [];
	enabled = !1;
	latest = {};
	crosshair = null;
	constructor(e) {
		this.options = e, e.extensions.onPointer("dblclick", () => this.onDoubleClick());
	}
	sync(e) {
		return e !== this.enabled && (this.enabled = e, e ? (this.render(), !0) : (this.clearSeries(), this.syncPanes(0), this.latest = {}, this.crosshair = null, !0));
	}
	setIndicators(e) {
		return this.indicators = e, this.enabled ? (this.render(), !0) : !1;
	}
	refreshIndicators(e) {
		let t = this.refreshEntries(this.entries.filter(({ indicator: t }) => e.includes(t.id)));
		return t === "data" || t === "rebuilt";
	}
	repaint() {
		return this.enabled ? (this.render(), !0) : !1;
	}
	candlesChanged(e) {
		if (!this.enabled) return null;
		if (e === "reset" || e === "prepend") return this.render(), "full";
		if (e === "append") {
			let e = this.entries.filter(({ indicator: e }) => e.updates === "bar");
			if (this.refreshEntries(e) === "rebuilt") return "full";
		}
		return this.updateTails(), e === "append" ? "bar" : "tick";
	}
	latestValues() {
		return { ...this.latest };
	}
	crosshairMoved(e) {
		return this.enabled ? (this.crosshair = e, Object.fromEntries(this.entries.map(({ indicator: t, series: n }) => [t.id, $i(n, e)]))) : {};
	}
	outputs() {
		return this.enabled ? this.visible().map((e) => ({
			id: e.id,
			outputs: this.compute(e)
		})) : [];
	}
	paneElements() {
		let e = this.chart().panes();
		return this.panes.flatMap(({ index: t }) => e[t]?.getHTMLElement() ?? []);
	}
	chart() {
		return this.options.extensions.chart;
	}
	visible() {
		return this.indicators.filter((e) => !e.hidden);
	}
	compute(e) {
		return e.compute(this.options.extensions.candles());
	}
	gapTimes(e) {
		return e.gaps ? this.options.extensions.candles().map((e) => e.time) : void 0;
	}
	refreshEntries(e) {
		let t = e.map((e) => ({
			entry: e,
			outputs: this.compute(e.indicator)
		}));
		return t.length === 0 ? "none" : t.some(({ entry: e, outputs: t }) => t.length !== e.series.length) ? (this.render(), "rebuilt") : (t.forEach(({ entry: e, outputs: t }) => {
			e.tail = void 0, this.setOutputData(e, t);
		}), t.some(({ outputs: e }) => e.length > 0) ? "data" : "empty");
	}
	updateTails() {
		let e = this.options.extensions.candles(), t = e.at(-1);
		t && this.entries.forEach((n) => {
			if (n.indicator.updates === "bar") return;
			n.tail = qi(n.indicator, e, n.tail);
			let r = Yi(n.tail, t, () => this.compute(n.indicator));
			this.remember(n.indicator.id, r), this.writeLive(n, r, t.time);
		});
	}
	writeLive({ indicator: e, series: t }, n, r) {
		let i = ta(e.opacity);
		n.forEach((n, a) => {
			let o = t[a], s = o && Xi(n, o.seriesType(), r, i, e.gaps === !0);
			o && s && o.update(s);
		});
	}
	remember(e, t) {
		let n = this.options.extensions.candles().at(-1)?.time;
		this.latest[e] = Zi(t, n);
	}
	onDoubleClick() {
		let e = this.crosshair, t = e?.point;
		if (!e || !t || this.options.tool() !== "cursor" || (e.paneIndex ?? 0) === 0 && (this.options.drawingAt(t.x, t.y) !== null || this.options.alertIdAt(t.y) !== null)) return !1;
		let n = e.hoveredInfo?.series, r = this.entries.find(({ series: t }) => t.some((t) => ea(t, e))) ?? this.entries.find(({ series: e }) => e.some((e) => e === n));
		return r ? (this.options.events().onIndicatorEdit?.(r.indicator.id), !0) : !1;
	}
	setOutputData(e, t) {
		this.remember(e.indicator.id, Ji(t));
		let n = ta(e.indicator.opacity), r = this.gapTimes(e.indicator);
		t.forEach((t, i) => e.series[i]?.setData(ra(t, n, r)));
	}
	render() {
		let e = this.chart().panes().map((e) => e.getStretchFactor());
		this.clearSeries(), this.latest = {};
		let t = this.visible();
		this.syncPanes(t.filter(({ placement: e }) => e === "pane").length), this.entries = this.place(t).map(({ indicator: e, pane: t }) => ({
			indicator: e,
			series: this.addSeries(e, t)
		})), this.restoreStretch(e);
	}
	place(e) {
		let t = 0;
		return e.map((e) => {
			if (e.placement === "overlay") return {
				indicator: e,
				pane: 0
			};
			let n = this.panes[t]?.index ?? 0;
			return t += 1, {
				indicator: e,
				pane: n
			};
		});
	}
	clearSeries() {
		let e = this.chart();
		this.entries.forEach(({ series: t }) => t.forEach((t) => e.removeSeries(t))), this.entries = [];
	}
	syncPanes(e) {
		let { extensions: t } = this.options;
		for (; this.panes.length < e;) this.panes.push(t.addPane(1));
		for (; this.panes.length > e;) this.panes.pop()?.remove();
	}
	restoreStretch(e) {
		let t = this.chart().panes(), n = t.length === e.length;
		t.forEach((t, r) => t.setStretchFactor((n ? e[r] : void 0) ?? (r === 0 ? 3 : 1)));
	}
	addSeries(e, t) {
		let n = ta(e.opacity), r = this.gapTimes(e), i = this.compute(e);
		return this.remember(e.id, Ji(i)), i.map((i, a) => {
			let o = this.addOutput(e, i, t);
			return o.setData(ra(i, n, r)), a === 0 && i.kind === "line" && this.addLevels(e, o), o;
		});
	}
	addOutput(e, t, n) {
		let r = ta(e.opacity)(t.color), i = oa(e.id, t, n);
		return t.kind === "histogram" ? this.chart().addSeries(a, {
			...i,
			color: r
		}, n) : this.chart().addSeries(o, {
			...i,
			color: r,
			lineWidth: F(e.lineWidth ?? (t.thin ? 1 : 2)),
			lineStyle: U[e.dash ?? "solid"]
		}, n);
	}
	addLevels(e, t) {
		e.levels?.forEach((n) => t.createPriceLine({
			price: n,
			color: e.levelColor ?? this.options.levelColor(),
			lineStyle: U[e.levelDash ?? "dashed"],
			lineWidth: F(e.levelWidth ?? 1),
			axisLabelVisible: !1
		}));
	}
};
function oa(e, t, n) {
	let r = Gi(e, t);
	return {
		lastValueVisible: n > 0,
		priceLineVisible: !1,
		crosshairMarkerVisible: !1,
		...r ? { priceScaleId: r } : {},
		...Ki(n, t) ? {} : { autoscaleInfoProvider: () => null },
		...n > 0 ? { priceFormat: ia } : {}
	};
}
// src/core/candleUpdates.ts
function sa(e, t) {
	let { tail: n, prepend: r } = et(e, t);
	return n ? t.length === e.length ? "tick" : "append" : r ? "prepend" : "reset";
}
// src/core/corePrimitives.ts
var ca = (e, t) => S(e.weekend, t.weekendOpacity), la = (e, t) => !e && xe(t);
function ua({ candles: e, timeframeSeconds: t, timeZone: n, skipWeekends: r }) {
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
var da = class {
	series;
	weekends = new $t();
	sessionBreaks = new nn();
	timeLabels = new We();
	futureTime = new lt();
	highLow;
	countdown = new ct();
	constructor(e) {
		this.series = e, this.highLow = new ft(e);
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
		let { labels: t, breaks: n, shaded: r } = ua(e);
		this.timeLabels.update(t), this.countdown.update({ barSeconds: e.timeframeSeconds }), this.sessionBreaks.setBreaks(n.times, n.barSeconds, n.timeZone, n.skipWeekends), this.weekends.setTimes(r, e.timeframeSeconds, e.timeZone);
	}
	setRange(e) {
		this.highLow.setRange(e);
	}
	setFuturePoint(e) {
		this.futureTime.setPoint(e);
	}
	applyPalette(e, t, n) {
		this.sessionBreaks.update({ color: e.sessionBreak }), this.futureTime.setBackground(e.crosshairLabel), this.timeLabels.update({ gridColor: e.grid }), this.weekends.update({ color: ca(e, n) }), this.highLow.setColor(n.highLowColor ?? e.highLow), this.countdown.update({
			up: t.up,
			down: t.down,
			fixed: e.lastPriceLine
		});
	}
	applyDisplay(e, t) {
		this.highLow.setMode(e.highLowRange), this.highLow.setLine(F(e.highLowWidth), U[e.highLowDash]), this.highLow.setColor(e.highLowColor ?? t.highLow), this.weekends.update({
			visible: e.weekends,
			color: ca(t, e)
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
function fa(e) {
	return [...e].sort((e, t) => e.time - t.time).map((e) => ({
		...e,
		time: w(e.time)
	}));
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
}, pa = {
	footprint: 1,
	priceAlerts: 2,
	drawings: 3
}, ma = class {
	items = [];
	series = null;
	attach(e, t = 1e400) {
		return this.has(e) || this.insert({
			primitive: e,
			rank: t
		}), () => {
			this.has(e) && (this.items = this.items.filter((t) => t.primitive !== e), this.series?.detachPrimitive(e));
		};
	}
	moveTo(e) {
		if (e === this.series) return;
		let t = this.series;
		this.items.forEach(({ primitive: n }) => {
			t?.detachPrimitive(n), e.attachPrimitive(n);
		}), this.series = e;
	}
	detachAll() {
		this.items.forEach(({ primitive: e }) => this.series?.detachPrimitive(e)), this.items = [], this.series = null;
	}
	has(e) {
		return this.items.some((t) => t.primitive === e);
	}
	insert(e) {
		let t = this.items.findIndex((t) => t.rank > e.rank), n = t === -1 ? [] : this.items.slice(t), r = t === -1 ? this.items : this.items.slice(0, t);
		n.forEach(({ primitive: e }) => this.series?.detachPrimitive(e)), this.items = [
			...r,
			e,
			...n
		], [e, ...n].forEach(({ primitive: e }) => this.series?.attachPrimitive(e));
	}
};
function ha(e) {
	let t = !1;
	return () => {
		t || (t = !0, e());
	};
}
// src/core/coreChart.ts
var ga = () => ({
	down: new Q(),
	move: new Q(),
	up: new Q(),
	click: new Q(),
	dblclick: new Q()
});
function _a(e, t) {
	let n = 0, r = e.length - 1, i = -1;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2);
		(e[a]?.time ?? 0) <= t ? (i = a, n = a + 1) : r = a - 1;
	}
	return i;
}
function va(e, t) {
	let n = e[_a(e, t)];
	return n?.time === t ? n : null;
}
function ya(e, t) {
	return u(e, {
		autoSize: !0,
		crosshair: { mode: i.Normal },
		timeScale: {
			tickMarkFormatter: () => "",
			barSpacing: G,
			rightOffset: t * 6 / G,
			rightBarStaysOnScroll: !0
		},
		rightPriceScale: { scaleMargins: {
			top: .08,
			bottom: .24
		} }
	});
}
function ba(e, t = {}) {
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
function xa(e) {
	let { container: t, pointer: n } = e, r = t.ownerDocument, i = r.defaultView, a = !1, o = !1, s = null, c = () => {
		a = !1, o && (o = !1, e.lockInput(!1));
	}, l = (t, r) => n[t].count() > 0 && n[t].handled(e.hit(r)), u = (t) => {
		a = !0, l("down", t) && (o = !0, e.lockInput(!0));
	}, d = (n) => {
		let r = n.target instanceof Node && t.contains(n.target);
		(a || r) && (a = !1, l("up", n), o && e.lockInput(!1), o = !1, e.scaleInput(), s === null && i && (s = i.requestAnimationFrame(() => {
			s = null, e.scaleInput();
		})));
	}, f = (t) => {
		l("dblclick", t), e.scaleInput();
	}, p = (t) => {
		e.wheel.handled(t) || e.coreWheel(t);
	}, m = (n) => {
		(t.contains(r.activeElement) || t.matches(":hover")) && e.key.handled(n);
	}, h = [
		$(t, "pointerdown", u, !0),
		Sa(r, "pointerup", d),
		Sa(r, "pointercancel", c),
		...i ? [Ca(i, "blur", c)] : [],
		$(t, "pointermove", (e) => l("move", e)),
		$(t, "pointerleave", () => e.pointerLeft()),
		$(t, "click", (e) => l("click", e)),
		$(t, "dblclick", f),
		Sa(r, "keydown", m),
		$(t, "wheel", p, {
			capture: !0,
			passive: !1
		})
	];
	return {
		stop: () => {
			h.forEach((e) => e()), s !== null && i?.cancelAnimationFrame(s), s = null;
		},
		release: c
	};
}
function $(e, t, n, r) {
	return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
}
function Sa(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
function Ca(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
// src/core/priceLayer.ts
var wa = class {
	chart;
	look;
	onSeriesChange;
	candleSeries;
	typeSeries = null;
	volume = null;
	primitives = new ma();
	roundPrices = new ht();
	roundPricesAttached = !1;
	heikinAshiTail = new hr();
	constructor(e, t, n) {
		this.chart = e, this.look = t, this.onSeriesChange = n, this.candleSeries = e.addSeries(r, {}), this.primitives.moveTo(this.candleSeries);
	}
	priceSeries() {
		return this.typeSeries ?? this.candleSeries;
	}
	volumeSeries() {
		return this.volume;
	}
	attachPrimitive(e, t) {
		return this.primitives.attach(e, t);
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
		this.candleSeries.setData(e.map(W)), this.typeSeries?.setData(ir(t, e, this.colors())), this.volume?.setData(e.map((e) => nr(e, n)));
	}
	updateTail() {
		let { candles: e, chartType: t, palette: n } = this.look(), r = e.at(-1);
		r && (this.candleSeries.update(W(r)), this.volume?.update(nr(r, n)), this.typeSeries && gr(this.typeSeries, t, e, this.colors(), this.heikinAshiTail));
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
		this.candleSeries.applyOptions(_r(e, t, this.colors(), r));
		let i = vr(t, n.lastPriceLine);
		this.candleSeries.applyOptions(this.typeSeries || !r ? {
			priceLineVisible: !1,
			lastValueVisible: !1
		} : i), this.typeSeries?.applyOptions({
			...i,
			...yr(e, t),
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
		this.typeSeries && mr(this.typeSeries, t, this.colors(), e), this.repaintVolume(), this.applyLook();
	}
	repaintVolume() {
		let { candles: e, palette: t } = this.look();
		this.volume?.setData(e.map((e) => nr(e, t)));
	}
	detach() {
		this.primitives.detachAll(), this.roundPricesAttached && this.candleSeries.detachPrimitive(this.roundPrices), this.roundPricesAttached = !1;
	}
	priceFormat() {
		let { precision: e } = this.look();
		return this.roundPricesAttached ? this.roundPrices.format(e) : qe(e);
	}
	createTypeSeries() {
		let { candles: e, chartType: t } = this.look();
		if (tr(t)) return null;
		let n = fr(this.chart, t, this.colors(), e);
		return n.applyOptions({ priceFormat: this.priceFormat() }), n.setData(ir(t, e, this.colors())), n;
	}
	syncVolume() {
		let { volume: e, candles: t, palette: n } = this.look();
		e !== (this.volume !== null) && (this.volume ? (this.chart.removeSeries(this.volume), this.volume = null) : (this.volume = this.chart.addSeries(a, {
			priceScaleId: "volume",
			priceFormat: { type: "volume" },
			lastValueVisible: !1,
			priceLineVisible: !1
		}, 0), this.applyVolumeMargins(), this.volume.setData(t.map((e) => nr(e, n)))));
	}
}, Ta = {
	volume: !0,
	wheelZoom: !0,
	highLow: !0,
	barCountdown: !0,
	roundPrices: !0,
	watermark: null,
	priceAlerts: !1,
	drawings: !1,
	indicators: !1,
	compare: !1,
	footprint: !1
}, Ea = 30, Da = 56, Oa = "trade-chart", ka = class {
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
	indicators;
	compare;
	footprint;
	priceLines = [];
	watermark;
	wheel = null;
	autoScale = !0;
	latestVisible = null;
	pointerHandlers = ga();
	keyHandlers = new Q();
	wheelHandlers = new Q();
	candleHandlers = new Q();
	crosshairHandlers = new Q();
	seriesHandlers = new Q();
	priceVisible = !0;
	tool = "cursor";
	input = {
		stop: () => void 0,
		release: () => void 0
	};
	destroyed = !1;
	constructor(e, t, n = {}) {
		this.container = e, this.events = n, this.palette = t.palette, this.display = {
			...le,
			...t.display
		}, this.texts = ba(ue, t.texts), this.timeZone = t.timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone, this.timeframeSeconds = t.timeframeSeconds, this.precision = t.precision, this.chartType = t.chartType ?? "candles", this.features = {
			...Ta,
			...t.features
		}, this.chart = ya(e, this.display.marginRight), this.layer = new wa(this.chart, () => this.priceLook(), (e) => this.seriesHandlers.emit(e)), this.core = new da(this.layer.candleSeries), this.markers = d(this.layer.candleSeries, [], { autoScale: !1 }), this.watermark = this.createWatermark(), [this.extensions, this.alerts, this.drawings, this.indicators, this.compare, this.footprint] = this.createWiring(), this.setUp();
	}
	setCandles(e) {
		let t = this.candles, n = sa(t, e);
		this.candles = e, this.core.setCandles(e), n !== "tick" && this.setClock(), n === "tick" || n === "append" ? this.layer.updateTail() : this.replaceData(t.length, n);
		let r = this.indicators.candlesChanged(n);
		this.compare.candlesChanged(n), this.candleHandlers.emit(e, n), this.footprint.refresh(), this.reportLatestVisible(this.chart.timeScale().getVisibleLogicalRange()), r && this.events.onIndicatorsUpdate?.(r), this.emitLatest();
	}
	setPalette(e) {
		JSON.stringify(e) !== JSON.stringify(this.palette) && (this.palette = e, this.applyPalette(), this.footprint.refresh(), this.alerts.refresh(), this.indicators.repaint() && this.indicatorsUpdated("full"));
	}
	setDisplay(e) {
		this.display = {
			...this.display,
			...e
		}, "offSessionBars" in e && this.setClock(), this.applyDisplay(), this.alerts.refresh(), this.drawings.refresh(), ("upColor" in e || "downColor" in e) && this.applyPalette();
	}
	setTexts(e) {
		this.texts = ba(this.texts, e), this.applyTexts(), this.drawings.refresh();
	}
	setTimeZone(e) {
		this.timeZone = e, this.setClock(), this.applyLocalization();
	}
	setTimeframe(e) {
		this.timeframeSeconds = e, this.setClock(), this.drawings.clearMeasure(), this.drawings.refresh(), this.chart.applyOptions({ timeScale: {
			timeVisible: e < T,
			secondsVisible: !1
		} }), this.applyLocalization();
	}
	setPrecision(e) {
		this.precision = e, this.layer.applyFormat(), this.footprint.refresh();
	}
	setChartType(e) {
		e !== this.chartType && (this.chartType = e, this.layer.rebuild(), this.footprint.refresh());
	}
	setFeatures(e) {
		this.features = {
			...this.features,
			...e
		}, this.layer.sync(), this.syncWheel(), this.applyExtras(), this.renderWatermark(), this.syncFeatures() && this.indicatorsUpdated("full");
	}
	setMarkers(e) {
		this.markers.setMarkers(fa(e));
	}
	setPriceVisible(e) {
		e !== this.priceVisible && (this.priceVisible = e, this.layer.applyLook(), this.applyExtras(), this.footprint.refresh());
	}
	setPriceLines(e) {
		this.priceLines.forEach((e) => this.layer.candleSeries.removePriceLine(e));
		let t = new Map(e.map((e) => [e.id, e]));
		this.priceLines = [...t.values()].map((e) => this.layer.candleSeries.createPriceLine({
			id: e.id,
			price: e.price,
			color: e.color,
			title: e.title ?? "",
			lineStyle: U[e.dash ?? "dashed"],
			lineWidth: F(e.width ?? 1),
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
	setFootprint(e) {
		this.footprint.setBars(e);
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
	setTool(e) {
		this.tool = e, this.drawings.setTool(e);
	}
	finishPending() {
		this.drawings.finishPending();
	}
	cancelPending() {
		this.drawings.cancelPending();
	}
	cancelInteraction() {
		this.drawings.cancelInteraction();
	}
	clearMeasure() {
		this.drawings.clearMeasure();
	}
	drawAtPointer(e) {
		return this.drawings.drawAtPointer(e);
	}
	setIndicators(e) {
		this.indicators.setIndicators(e) && this.indicatorsUpdated("full");
	}
	refreshIndicators(e) {
		this.indicators.refreshIndicators(e) && this.indicatorsUpdated("full");
	}
	setCompare(e) {
		this.compare.setCompare(e);
	}
	comparedCloses() {
		return this.compare.comparedCloses();
	}
	indicatorOutputs() {
		return this.indicators.outputs();
	}
	indicatorPaneElements() {
		return this.indicators.paneElements();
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
		let n = Math.max(0, _a(this.candles, e)), r = this.chart.timeScale().getVisibleLogicalRange(), i = r ? (r.to - r.from) / 2 : 50;
		this.chart.timeScale().setVisibleLogicalRange({
			from: n - i,
			to: n + i
		});
	}
	resetView() {
		let e = this.chart.timeScale();
		e.resetTimeScale(), e.applyOptions({ barSpacing: G }), e.scrollToPosition(this.marginBars(G), !1), this.setAutoScale(!0);
	}
	showCrosshairAt(e) {
		let t = e === null ? void 0 : this.candles[_a(this.candles, e)];
		t ? this.chart.setCrosshairPosition(t.close, w(t.time), this.layer.candleSeries) : this.chart.clearCrosshairPosition();
	}
	formatCrosshairTime(e, t = this.labelContext()) {
		return Er(e, t);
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
				_e(e.time, this.labelZone()),
				e.open,
				e.high,
				e.low,
				e.close,
				e.volume
			])
		};
	}
	destroy() {
		this.destroyed || (this.destroyed = !0, this.input.stop(), this.wheel?.detach(), this.wheel = null, this.detachFeatures(), this.layer.detach(), this.core.detach(), this.markers.detach(), this.watermark.detach(), [
			...Object.values(this.pointerHandlers),
			this.keyHandlers,
			this.wheelHandlers,
			this.candleHandlers,
			this.crosshairHandlers,
			this.seriesHandlers
		].forEach((e) => e.clear()), this.chart.remove(), this.container.classList.remove(Oa));
	}
	detachFeatures() {
		this.alerts.sync(!1), this.drawings.sync(!1), this.indicators.sync(!1), this.compare.sync(!1), this.footprint.sync(!1);
	}
	setUp() {
		this.container.classList.add(Oa), this.input = this.listen(), this.core.attach(this.chart), this.layer.sync(), this.applyPalette(), this.applyDisplay(), this.syncFeatures(), this.layer.rebuild(), this.applyTexts(), this.setTimeframe(this.timeframeSeconds), this.setTimeZone(this.timeZone), this.syncWheel(), this.chart.subscribeCrosshairMove(this.onCrosshairMove), this.chart.timeScale().subscribeVisibleLogicalRangeChange(this.onRange);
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
		let e = this.createExtensions(), t = this.createAlerts(e), n = this.createDrawings(e);
		return [
			e,
			t,
			n,
			new aa({
				extensions: e,
				levelColor: () => this.palette.level,
				events: () => this.events,
				tool: () => this.tool,
				drawingAt: (e, t) => n.drawingAt(e, t),
				alertIdAt: (e) => t.alertIdAt(e)
			}),
			new Pi({
				extensions: e,
				events: () => this.events
			}),
			new Ui({
				extensions: this.rankedExtensions(e, pa.footprint),
				state: () => ({
					chartType: this.chartType,
					priceVisible: this.priceVisible,
					precision: this.precision,
					palette: this.palette
				})
			})
		];
	}
	syncFeatures() {
		return this.alerts.sync(this.features.priceAlerts), this.drawings.sync(this.features.drawings), this.compare.sync(this.features.compare), this.footprint.sync(this.features.footprint), this.indicators.sync(this.features.indicators);
	}
	indicatorsUpdated(e) {
		this.events.onIndicatorsUpdate?.(e), this.emitLatest();
	}
	rankedExtensions(e, t) {
		return {
			...e,
			attachPrimitive: (e) => this.layer.attachPrimitive(e, t)
		};
	}
	createAlerts(e) {
		return new Lr({
			extensions: this.rankedExtensions(e, pa.priceAlerts),
			events: () => this.events,
			state: () => ({
				palette: this.palette,
				display: this.display,
				precision: this.precision,
				paneHeight: this.chart.panes()[0]?.getHeight() ?? 0,
				paneWidth: this.chart.timeScale().width()
			}),
			inputAllowed: () => this.drawings.alertInput()
		});
	}
	createDrawings(e) {
		return new wi({
			extensions: this.rankedExtensions(e, pa.drawings),
			events: () => this.events,
			state: () => ({
				barSeconds: this.timeframeSeconds,
				skipWeekends: this.skipsWeekends(),
				paneHeight: this.chart.panes()[0]?.getHeight() ?? 0,
				paneWidth: this.chart.timeScale().width(),
				magnet: this.display.drawingMagnet,
				measureBars: this.texts.measureBars
			}),
			alertInputChanged: () => this.alerts.refresh()
		});
	}
	listen() {
		return xa({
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
			scaleInput: () => this.reportAutoScale()
		});
	}
	lockInput(e) {
		let t = !this.wheel || { ...Dr };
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
		return t.setStretchFactor(e), this.chart.panes()[0]?.setStretchFactor(3), this.core.addGrid(this.chart), {
			index: t.paneIndex(),
			remove: ha(() => {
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
		return L(t.coordinateToTime(e) ?? void 0) ?? $e(this.candles, t.coordinateToLogical(e) ?? void 0, this.timeframeSeconds, this.skipsWeekends());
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
			timeZone: this.labelZone(),
			skipWeekends: this.skipsWeekends()
		});
	}
	labelZone() {
		return this.timeframeSeconds >= 86400 ? "UTC" : this.timeZone;
	}
	skipsWeekends() {
		return la(this.display.offSessionBars, this.timeframeSeconds);
	}
	applyPalette() {
		let e = this.palette;
		this.chart.applyOptions(wr(e)), this.core.applyPalette(e, this.layer.colors(), this.display), this.layer.repaint(), this.renderWatermark();
	}
	applyDisplay() {
		let e = this.display;
		this.chart.applyOptions(Cr(e)), this.core.applyDisplay(e, this.palette), this.applyScales(e), this.applyExtras(), this.layer.applyLook(), this.renderWatermark();
	}
	applyScales(e) {
		let t = this.chart.priceScale("right"), n = br[e.scaleMode];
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
			timeZone: this.labelZone(),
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
				fontSize: Da
			}]
		});
	}
	syncWheel() {
		this.features.wheelZoom !== (this.wheel !== null) && (this.wheel ? (this.wheel.detach(), this.wheel = null) : this.wheel = Pr(this.chart, {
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
		e && e.from < Ea && this.candles.length > 0 && this.events.onNeedMore?.(), this.reportLatestVisible(e), this.core.setRange(e), this.compare.rangeChanged();
	};
	onCrosshairMove = (e) => {
		let t = this.indicators.crosshairMoved(e);
		this.compare.crosshairMoved(e), this.crosshairHandlers.emit(e), this.showFutureTime(e);
		let n = L(e.time);
		e.sourceEvent && n !== null && this.events.onCrosshairTime?.(n), n === null || !e.point ? this.emitLatest() : this.events.onCrosshair?.({
			candle: va(this.candles, n),
			time: n,
			indicatorValues: t
		});
	};
	showFutureTime({ point: e, logical: t }) {
		let n = this.candles.at(-1), r = Math.round(t ?? 0) - (this.candles.length - 1);
		if (!e || !n || r <= 0 || !this.display.crosshair) {
			this.core.setFuturePoint(null);
			return;
		}
		let i = N(n.time, r, this.timeframeSeconds, this.skipsWeekends());
		this.core.setFuturePoint({
			last: n.time,
			bars: r,
			text: this.formatCrosshairTime(i)
		});
	}
	emitLatest() {
		this.events.onCrosshair?.({
			candle: this.candles.at(-1) ?? null,
			time: null,
			indicatorValues: this.indicators.latestValues()
		});
	}
};
// src/react/icons.tsx
function Aa({ children: e }) {
	return /* @__PURE__ */ _("svg", {
		width: "13",
		height: "13",
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: "2",
		strokeLinecap: "round",
		strokeLinejoin: "round",
		"aria-hidden": "true",
		children: e
	});
}
function ja() {
	return /* @__PURE__ */ v(Aa, { children: [/* @__PURE__ */ _("path", { d: "M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" }), /* @__PURE__ */ _("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})] });
}
function Ma() {
	return /* @__PURE__ */ v(Aa, { children: [
		/* @__PURE__ */ _("path", { d: "M10.73 5.08a10.74 10.74 0 0 1 11.2 6.57 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-1.44 2.49" }),
		/* @__PURE__ */ _("path", { d: "M14.08 14.16a3 3 0 0 1-4.24-4.24" }),
		/* @__PURE__ */ _("path", { d: "M17.48 17.5a10.75 10.75 0 0 1-15.42-5.15 1 1 0 0 1 0-.7 10.75 10.75 0 0 1 4.45-5.14" }),
		/* @__PURE__ */ _("path", { d: "m2 2 20 20" })
	] });
}
function Na() {
	return /* @__PURE__ */ v(Aa, { children: [/* @__PURE__ */ _("path", { d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" }), /* @__PURE__ */ _("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})] });
}
function Pa() {
	return /* @__PURE__ */ v(Aa, { children: [/* @__PURE__ */ _("path", { d: "M18 6 6 18" }), /* @__PURE__ */ _("path", { d: "m6 6 12 12" })] });
}
// src/react/LegendRow.tsx
function Fa(e) {
	let t = e.hidden ? e.texts.show : e.texts.hide;
	return /* @__PURE__ */ _("button", {
		type: "button",
		className: "trade-chart-legend__action trade-chart-legend__eye",
		"aria-pressed": e.hidden,
		"aria-label": `${t}: ${e.fullName}`,
		title: t,
		onClick: e.onToggle,
		children: e.hidden ? /* @__PURE__ */ _(Ma, {}) : /* @__PURE__ */ _(ja, {})
	});
}
function Ia(e) {
	return /* @__PURE__ */ _("button", {
		type: "button",
		className: "trade-chart-legend__action",
		"aria-label": `${e.text}: ${e.fullName}`,
		title: e.title,
		onClick: e.onClick,
		children: e.children
	});
}
function La(e, t) {
	return e.map((e) => t === void 0 ? wt(e) : e.toFixed(t)).join("  ");
}
function Ra(e) {
	let t = e.showParams ? e.fullName : e.name, n = e.hidden || void 0;
	if (!e.onEdit) return /* @__PURE__ */ _("span", {
		className: "trade-chart-legend__indicator-label",
		"data-hidden": n,
		children: t
	});
	let r = `${e.fullName} · ${e.texts.settings}`, i = e.variant === "volume";
	return /* @__PURE__ */ _("button", {
		type: "button",
		className: i ? "trade-chart-legend__volume-name" : "trade-chart-legend__indicator-name",
		"data-hidden": n,
		"aria-label": i ? r : e.fullName,
		title: r,
		onClick: e.onEdit,
		children: t
	});
}
function za(e) {
	return e.valueText === void 0 ? e.hidden || !e.showValues || !e.values?.length ? null : /* @__PURE__ */ _("span", {
		className: "trade-chart-legend__values",
		children: La(e.values, e.precision)
	}) : /* @__PURE__ */ _("span", {
		className: "trade-chart-legend__values",
		children: e.valueText
	});
}
function Ba({ change: e }) {
	return /* @__PURE__ */ _("b", {
		className: "trade-chart-legend__values trade-chart-legend__change",
		"data-direction": e >= 0 ? "up" : "down",
		children: Tt(e)
	});
}
function Va(e) {
	let t = e.variant === "compare";
	return /* @__PURE__ */ v("li", {
		className: t ? "trade-chart-legend__indicator trade-chart-legend__compare" : "trade-chart-legend__indicator",
		"data-testid": t ? "compare-row" : void 0,
		children: [
			e.color !== void 0 && /* @__PURE__ */ _("svg", {
				className: "trade-chart-legend__swatch",
				width: "10",
				height: "10",
				viewBox: "0 0 10 10",
				"aria-hidden": "true",
				children: /* @__PURE__ */ _("circle", {
					cx: "5",
					cy: "5",
					r: "5",
					fill: e.color
				})
			}),
			/* @__PURE__ */ _(Ra, { ...e }),
			/* @__PURE__ */ _(Fa, {
				hidden: e.hidden,
				fullName: e.fullName,
				texts: e.texts,
				onToggle: e.onToggle
			}),
			/* @__PURE__ */ _(za, { ...e }),
			e.change !== void 0 && !e.hidden && /* @__PURE__ */ _(Ba, { change: e.change }),
			e.onEdit && /* @__PURE__ */ _(Ia, {
				text: e.texts.settings,
				fullName: e.fullName,
				title: e.settingsTitle,
				onClick: e.onEdit,
				children: /* @__PURE__ */ _(Na, {})
			}),
			/* @__PURE__ */ _(Ia, {
				text: e.texts.remove,
				fullName: e.fullName,
				title: e.removeTitle,
				onClick: e.onRemove,
				children: /* @__PURE__ */ _(Pa, {})
			})
		]
	});
}
// src/react/PaneHeader.tsx
function Ha(e) {
	let t = e.showParams ? e.fullName : e.name;
	return /* @__PURE__ */ v("div", {
		className: "chart__pane-head",
		"data-pane": e.pane,
		"data-hovered": e.hovered || void 0,
		children: [/* @__PURE__ */ _("button", {
			type: "button",
			className: "chart__pane-name",
			"data-testid": "pane-name",
			"aria-label": e.fullName,
			title: `${e.fullName} · ${e.texts.settings}`,
			onClick: e.onEdit,
			children: t
		}), /* @__PURE__ */ v("span", {
			className: "chart__pane-actions",
			children: [
				/* @__PURE__ */ _(Fa, {
					hidden: e.hidden,
					fullName: e.fullName,
					texts: e.texts,
					onToggle: e.onToggle
				}),
				e.onEdit && /* @__PURE__ */ _(Ia, {
					text: e.texts.settings,
					fullName: e.fullName,
					title: e.settingsTitle,
					onClick: e.onEdit,
					children: /* @__PURE__ */ _(Na, {})
				}),
				/* @__PURE__ */ _(Ia, {
					text: e.texts.remove,
					fullName: e.fullName,
					title: e.removeTitle,
					onClick: e.onRemove,
					children: /* @__PURE__ */ _(Pa, {})
				})
			]
		})]
	});
}
// src/react/ChartLegend.tsx
var Ua = "-";
function Wa(e) {
	let t = e.value === void 0 ? Ua : e.value.toFixed(e.digits);
	return /* @__PURE__ */ v("span", { children: [
		e.label,
		" ",
		/* @__PURE__ */ _("b", { children: t })
	] });
}
function Ga({ candle: e, precision: t, texts: n, parts: r }) {
	let i = e ? e.close - e.open : 0, a = e?.open ? i / e.open * 100 : 0;
	return /* @__PURE__ */ v("div", {
		className: "trade-chart-legend__ohlc",
		"data-direction": i >= 0 ? "up" : "down",
		children: [
			r.ohlc && /* @__PURE__ */ v(ee, { children: [
				/* @__PURE__ */ _(Wa, {
					label: n.open,
					value: e?.open,
					digits: t
				}),
				/* @__PURE__ */ _(Wa, {
					label: n.high,
					value: e?.high,
					digits: t
				}),
				/* @__PURE__ */ _(Wa, {
					label: n.low,
					value: e?.low,
					digits: t
				}),
				/* @__PURE__ */ _(Wa, {
					label: n.close,
					value: e?.close,
					digits: t
				})
			] }),
			r.change && /* @__PURE__ */ _("b", { children: e ? Tt(a) : Ua }),
			r.volume && /* @__PURE__ */ v("span", { children: [
				n.volume,
				" ",
				/* @__PURE__ */ _("b", { children: e ? wt(e.volume) : Ua })
			] })
		]
	});
}
var Ka = {
	ohlc: !0,
	change: !0,
	volume: !0
};
function qa(e) {
	let t = {
		...Ka,
		...e.parts
	};
	return !e.candle || !(t.ohlc || t.change || t.volume) ? null : /* @__PURE__ */ _(Ga, {
		candle: e.candle,
		precision: e.precision,
		texts: e.texts,
		parts: t
	});
}
function Ja(e) {
	return e.title === void 0 && e.instrument === void 0 ? null : /* @__PURE__ */ v("div", {
		className: "trade-chart-legend__title",
		children: [e.title !== void 0 && /* @__PURE__ */ _("strong", { children: e.title }), e.instrument !== void 0 && /* @__PURE__ */ v("span", {
			className: "trade-chart-legend__instrument",
			children: ["· ", e.instrument]
		})]
	});
}
function Ya(e) {
	let { children: t } = e;
	return t == null || t === "" || typeof t == "boolean" ? null : /* @__PURE__ */ _("div", {
		className: "trade-chart-legend__extra",
		children: t
	});
}
function Xa(e) {
	let { collapsed: t } = e, n = e.rowCount ?? 0, r = n > 0 ? `${e.texts.expand} (${n})` : e.texts.expand, i = t ? r : e.texts.collapse;
	return /* @__PURE__ */ v("div", {
		className: "trade-chart-legend",
		children: [
			/* @__PURE__ */ v("div", {
				className: "trade-chart-legend__head",
				children: [
					/* @__PURE__ */ _(Ja, {
						title: e.title,
						instrument: e.instrument
					}),
					!t && /* @__PURE__ */ _(Ga, {
						candle: e.info.candle ?? e.last,
						precision: e.precision,
						texts: e.texts,
						parts: {
							...Ka,
							...e.parts
						}
					}),
					!t && /* @__PURE__ */ _(Ya, { children: e.extra }),
					/* @__PURE__ */ _("button", {
						type: "button",
						className: "trade-chart-legend__collapse",
						"aria-expanded": !t,
						"aria-label": i,
						title: i,
						onClick: e.onToggle,
						children: t ? "+" : "-"
					})
				]
			}),
			e.compareRows,
			!t && e.rows
		]
	});
}
// src/react/TradeChartLegend.tsx
function Za(e) {
	return e.volumeValue ? e.options.volume ?? "off" : "off";
}
function Qa(e, t) {
	return e && (() => e(t));
}
function $a(e) {
	return e.compare.length === 0 ? null : /* @__PURE__ */ _("ul", {
		className: "trade-chart-legend__indicators trade-chart-legend__compares",
		children: e.compare.map((t) => /* @__PURE__ */ _(Va, {
			variant: "compare",
			name: t.name,
			fullName: t.name,
			showParams: !0,
			showValues: !0,
			hidden: t.hidden === !0,
			color: t.color,
			change: e.compareChanges[t.key],
			texts: e.texts,
			removeTitle: e.texts.remove,
			onToggle: () => e.onCompareToggle?.(t.key),
			onRemove: () => e.onCompareRemove?.(t.key)
		}, t.key))
	});
}
function eo(e) {
	let { options: t, texts: n } = e, r = t.showIndicatorValues ?? !0, i = t.showIndicatorParams ?? !0, a = Za(e), o = e.info.candle ?? e.last;
	return /* @__PURE__ */ v("ul", {
		className: "trade-chart-legend__indicators",
		children: [a !== "off" && /* @__PURE__ */ _(Va, {
			variant: "volume",
			name: n.volume,
			fullName: n.volume,
			showParams: !0,
			values: o ? [o.volume] : void 0,
			showValues: r,
			hidden: a === "hidden",
			texts: n,
			settingsTitle: n.settings,
			removeTitle: n.remove,
			onToggle: () => e.onVolumeToggle?.(),
			onEdit: e.onVolumeEdit,
			onRemove: () => e.onVolumeRemove?.()
		}), e.indicators.map((t) => /* @__PURE__ */ _(Va, {
			name: t.name,
			fullName: t.fullName,
			showParams: i,
			values: e.info.indicatorValues[t.id],
			valueText: t.valueText,
			showValues: r,
			hidden: t.hidden === !0,
			precision: t.placement === "overlay" ? e.precision : void 0,
			texts: n,
			settingsTitle: n.settings,
			removeTitle: n.remove,
			onToggle: () => e.onIndicatorToggle?.(t.id),
			onEdit: Qa(e.onIndicatorEdit, t.id),
			onRemove: () => e.onIndicatorRemove?.(t.id)
		}, t.id))]
	});
}
function to(e) {
	let t = Za(e), n = e.indicators.length + (t === "off" ? 0 : 1);
	return /* @__PURE__ */ _(Xa, {
		info: e.info,
		last: e.last,
		precision: e.precision,
		texts: e.texts,
		title: e.options.title,
		instrument: e.options.instrument,
		collapsed: e.collapsed,
		onToggle: e.onCollapse,
		compareRows: /* @__PURE__ */ _($a, { ...e }),
		rows: n > 0 ? /* @__PURE__ */ _(eo, { ...e }) : void 0,
		rowCount: n,
		parts: { volume: e.volumeValue },
		extra: e.options.extra?.((e.info.candle ?? e.last)?.time ?? null)
	});
}
// src/react/dynamicStyle.ts
function no() {
	if (!(typeof document < "u" && typeof CSSStyleSheet < "u" && Array.isArray(document.adoptedStyleSheets))) return { set: () => void 0 };
	let e = new CSSStyleSheet();
	return { set: (t) => {
		e.replaceSync(t), t === "" ? document.adoptedStyleSheets = document.adoptedStyleSheets.filter((t) => t !== e) : document.adoptedStyleSheets.includes(e) || (document.adoptedStyleSheets = [...document.adoptedStyleSheets, e]);
	} };
}
// src/react/usePaneBoxes.ts
var ro = 4;
function io(e, t, n, r) {
	let [i, a] = b([]);
	return y(() => {
		let n = t.current;
		if (!e || !n || r === 0) {
			a([]);
			return;
		}
		let i = () => {
			let t = n.getBoundingClientRect().top;
			a(e.indicatorPaneElements().map((e) => {
				let n = e.getBoundingClientRect();
				return {
					top: n.top - t,
					bottom: n.bottom - t
				};
			}));
		}, o = typeof ResizeObserver > "u" ? null : new ResizeObserver(i), s = requestAnimationFrame(() => {
			i(), e.indicatorPaneElements().forEach((e) => o?.observe(e));
		});
		return () => {
			cancelAnimationFrame(s), o?.disconnect();
		};
	}, [
		e,
		t,
		n,
		r
	]), i;
}
function ao(e, t, n, r) {
	let i = io(e, t, n, r), [a, o] = b(null), s = te(), [c] = b(no);
	return y(() => {
		c.set(i.map((e, t) => `.trade-chart-host[data-chart-id="${s}"] .chart__pane-head[data-pane="${t}"] { top: ${e.top + ro}px; }`).join("\n"));
	}, [
		c,
		i,
		s
	]), y(() => () => c.set(""), [c]), {
		boxes: i,
		hovered: a,
		chartId: s,
		onPointer: (e) => {
			let n = t.current?.getBoundingClientRect().top ?? 0, r = e === null ? NaN : e - n, a = i.findIndex((e) => r >= e.top && r < e.bottom);
			o(a < 0 ? null : a);
		}
	};
}
// src/react/useStableList.ts
function oo(e, t) {
	return e.length === t.length && e.every((e, n) => Object.is(e, t[n]));
}
function so(e) {
	let [t, n] = b(e);
	return t === e || oo(t, e) ? t : (n(e), e);
}
// src/react/useTradeChart.ts
var co = {
	candle: null,
	time: null,
	indicatorValues: {}
}, lo = Object.freeze([]), uo = Object.freeze([]), fo = Object.freeze([]), po = Object.freeze([]), mo = Object.freeze([]), ho = Object.freeze([]), go = Object.freeze([]), _o = Object.freeze({});
function vo(e) {
	return e === void 0 || e === "dark" ? oe.dark : e === "light" ? oe.light : e;
}
function yo(e, t) {
	return bo(e, t).info;
}
function bo(e, t) {
	let [n, r] = b(co), [i, a] = b(_o), [o, s] = b(null), c = ne(t);
	return c.current = t, y(() => {
		let t = e.current;
		if (!t) return;
		let n = c.current, i = new ka(t, {
			palette: vo(n.theme),
			display: n.display,
			texts: n.texts,
			timeZone: n.timeZone,
			timeframeSeconds: n.timeframe,
			precision: n.precision,
			chartType: n.chartType,
			features: n.features
		}, {
			onCrosshair: (e) => {
				r(e), c.current.onCrosshair?.(e);
			},
			onCrosshairTime: (e) => c.current.onCrosshairTime?.(e),
			onNeedMore: () => c.current.onNeedMore?.(),
			onLatestVisible: (e) => c.current.onLatestVisible?.(e),
			onAutoScaleChange: (e) => c.current.onAutoScaleChange?.(e),
			onAlertPlus: (e) => c.current.onAlertPlus?.(e),
			onAlertRemove: (e) => c.current.onAlertRemove?.(e),
			onAlertMove: (e, t) => c.current.onAlertMove?.(e, t),
			onAlertSelect: (e) => c.current.onAlertSelect?.(e),
			onAlertEdit: (e) => c.current.onAlertEdit?.(e),
			onAlertAdd: (e) => c.current.onAlertAdd?.(e),
			onDrawingAdd: (e, t, n) => c.current.onDrawingAdd?.(e, t, n),
			onDrawingSelect: (e) => c.current.onDrawingSelect?.(e),
			onDrawingEdit: (e) => c.current.onDrawingEdit?.(e),
			onDrawingMove: (e, t) => c.current.onDrawingMove?.(e, t),
			onPendingChange: (e) => c.current.onPendingChange?.(e),
			onIndicatorsUpdate: (e) => c.current.onIndicatorsUpdate?.(e),
			onIndicatorEdit: (e) => c.current.onIndicatorEdit?.(e),
			onCompareChange: (e) => {
				a(e), c.current.onCompareChange?.(e);
			},
			alertLabel: n.alertLabel ? (e) => c.current.alertLabel?.(e) ?? "" : void 0
		}), o = (n.layers ?? []).map((e) => e(i.extensions));
		return s(i), n.onReady?.(i), () => {
			o.forEach((e) => e()), s(null), i.destroy();
		};
	}, [e]), xo(o, t), {
		info: n,
		core: o,
		compareChanges: i
	};
}
function xo(e, t) {
	y(() => e?.setPalette(vo(t.theme)), [e, t.theme]), y(() => {
		t.timeZone !== void 0 && e?.setTimeZone(t.timeZone);
	}, [e, t.timeZone]), y(() => e?.setTimeframe(t.timeframe), [e, t.timeframe]), y(() => e?.setPrecision(t.precision), [e, t.precision]), y(() => {
		t.chartType !== void 0 && e?.setChartType(t.chartType);
	}, [e, t.chartType]), y(() => {
		t.display && e?.setDisplay(t.display);
	}, [e, t.display]), y(() => {
		t.texts && e?.setTexts(t.texts);
	}, [e, t.texts]), y(() => {
		t.features && e?.setFeatures(t.features);
	}, [e, t.features]), y(() => e?.setMarkers(t.markers ?? fo), [e, t.markers]), y(() => e?.setPriceLines(t.priceLines ?? po), [e, t.priceLines]), wo(e, t), So(e, t), Co(e, t), y(() => e?.setPriceVisible(t.priceVisible ?? !0), [e, t.priceVisible]), y(() => e?.setCandles(t.candles), [e, t.candles]);
}
function So(e, t) {
	y(() => e?.setDrawings(t.drawings ?? uo), [e, t.drawings]), y(() => e?.setSelectedDrawing(t.selectedDrawingId ?? null), [e, t.selectedDrawingId]), y(() => e?.setTool(t.tool ?? "cursor"), [e, t.tool]);
}
function Co(e, t) {
	let n = so(t.indicators ?? mo), r = so(t.compare ?? ho);
	y(() => e?.setIndicators(n), [e, n]), y(() => e?.setCompare(r), [e, r]);
	let i = so(t.footprint ?? go);
	y(() => e?.setFootprint(i), [e, i]);
}
function wo(e, t) {
	y(() => e?.setAlerts(t.alerts ?? lo), [e, t.alerts]), y(() => e?.setSelectedAlert(t.selectedAlertId ?? null), [e, t.selectedAlertId]);
}
// src/react/TradeChart.tsx
var To = Object.freeze([]), Eo = Object.freeze([]);
function Do(e) {
	return e.filter((e) => !e.hidden && e.placement === "pane");
}
function Oo(e) {
	let { props: t, texts: n } = e, r = t.legend !== !1 && (t.legend?.showIndicatorParams ?? !0);
	return e.indicators.slice(0, e.tops).map((i, a) => /* @__PURE__ */ _(Ha, {
		pane: a,
		hovered: e.hovered === a,
		name: i.name,
		fullName: i.fullName,
		showParams: r,
		showValues: !1,
		hidden: !1,
		texts: n,
		settingsTitle: n.settings,
		removeTitle: n.remove,
		onToggle: () => t.onIndicatorToggle?.(i.id),
		onEdit: t.onIndicatorEdit && (() => t.onIndicatorEdit?.(i.id)),
		onRemove: () => t.onIndicatorRemove?.(i.id)
	}, i.id));
}
function ko(e) {
	return e.ariaLabel === void 0 ? {} : {
		role: "group",
		"aria-label": e.ariaLabel,
		"aria-describedby": e.ariaDescribedBy
	};
}
function Ao(e, t) {
	y(() => {
		let n = e.current;
		if (!t || !n) return;
		let r = /* @__PURE__ */ new WeakMap(), i = () => n.querySelectorAll("canvas"), a = () => i().forEach((e) => {
			r.has(e) || r.set(e, e.getAttribute("aria-hidden")), e.setAttribute("aria-hidden", "true");
		});
		a();
		let o = new MutationObserver(a);
		return o.observe(n, {
			childList: !0,
			subtree: !0
		}), () => {
			o.disconnect(), i().forEach((e) => {
				if (!r.has(e)) return;
				let t = r.get(e);
				t == null ? e.removeAttribute("aria-hidden") : e.setAttribute("aria-hidden", t);
			});
		};
	}, [e, t]);
}
function jo(e) {
	let t = ne(null), [n, r] = b(!1), { info: i, core: a, compareChanges: o } = bo(t, e), { candles: s, legend: c } = e;
	Ao(t, e.ariaLabel !== void 0);
	let l = so(e.indicators ?? To), u = {
		...Ta,
		...e.features
	}, d = u.indicators ? Do(l) : To, f = ao(a, t, l, d.length), p = {
		...ue.legend,
		...e.texts?.legend
	}, m = (c && c.collapsed) ?? n, h = () => {
		r(!m), e.onLegendCollapse?.(!m);
	};
	return /* @__PURE__ */ v("div", {
		className: ["trade-chart-host", e.className].filter(Boolean).join(" "),
		"data-chart-id": f.chartId,
		onMouseMove: (e) => f.onPointer(e.clientY),
		onMouseLeave: () => f.onPointer(null),
		children: [
			/* @__PURE__ */ _("div", {
				ref: t,
				className: "trade-chart-host__canvas",
				...ko(e)
			}),
			c !== !1 && /* @__PURE__ */ _(to, {
				...e,
				options: c ?? {},
				info: i,
				last: s.at(-1) ?? null,
				precision: e.precision,
				texts: p,
				indicators: l,
				compare: e.compare ?? Eo,
				compareChanges: o,
				collapsed: m,
				onCollapse: h,
				volumeValue: u.volume
			}),
			/* @__PURE__ */ _(Oo, {
				props: e,
				indicators: d,
				tops: f.boxes.length,
				hovered: f.hovered,
				texts: p
			})
		]
	});
}
// src/index.ts
var Mo = "0.0.17";
export { on as BARS_MODES, hn as BRUSH_TOLERANCE, ct as BarCountdownPrimitive, oe as CHART_PALETTES, xt as CHART_TYPES, bt as CHART_TYPE_GROUPS, Xa as ChartLegend, g as DARK_ALERT_COLORS, le as DEFAULT_DISPLAY, Ta as DEFAULT_FEATURES, ue as DEFAULT_TEXTS, ln as DRAWING_KINDS, mn as FIB_EXTENSION_LEVELS, pn as FIB_LEVELS, Ge as FIGURE_SPACE, cn as FIXED_COLOR_KINDS, fn as FONT_SIZES, It as FUTURE_SHARE, lt as FutureTimeLabel, ce as HIGH_LOW_RANGES, ft as HighLowLines, R as KIND_SPECS, m as LIGHT_ALERT_COLORS, un as LINE_DASHES, dn as LINE_WIDTHS, Va as LegendRow, qa as LegendValues, xr as MARGIN_UNIT_PX, Pt as MAX_WHEEL_STEP, Ft as MIN_VISIBLE_BARS, G as OPENING_BAR_SPACING, sn as OWN_COLOR_KINDS, gn as PATH_MIN_POINTS, Mn as PATTERN_MIN_BARS, Vn as POSITION_BARS, Ha as PaneHeader, yt as PriceZoom, ht as RoundPricesPrimitive, nn as SessionBreaksPrimitive, rn as TEXT_ALIGNS, an as TEXT_POSITIONS, We as TimeLabels, jo as TradeChart, ka as TradeChartCore, h as UserPriceAlerts, Mo as VERSION, Dr as WHEEL_HANDLE_SCALE, Nt as WHEEL_ZOOM, Mt as WHEEL_ZOOM_RATE, $t as WeekendsPrimitive, Qe as averageClose, Kn as averageRange, Ee as barEnd, Te as barStart, we as barsAfter, ut as barsInRange, et as candleUpdateKind, sa as candlesKind, Kt as clampRight, I as closedBarsOf, S as colorWithOpacity, Yn as constrainPoints, C as contrastText, Nn as copyBars, jt as createCrosshairBus, qt as cursorLogical, O as dashPattern, bn as defaultStyle, xn as dragPoints, $e as extrapolateTime, Bn as flipPoints, ot as formatCountdown, _e as formatDateTime, Zn as formatDuration, Et as formatSize, jn as fractionalTime, Ut as futureLimit, yn as hasLineText, en as hasSessionBreaks, Ct as heikinAshi, xe as hidesWeekends, dt as highLow, St as isChartType, vn as isDrawingKind, In as isLineMode, Gn as isPositionKind, Yt as isWeekend, st as labelTextColor, me as localDayStart, Sn as logicalToTime, kt as logicalToX, Sr as marginForBars, Xn as measureStats, zn as mirrorPoints, ae as mix, Rn as moveByBars, Ze as nextHeikinAshi, Ke as padPrice, Ln as placeBars, qn as positionPoints, Jn as positionStats, mt as roundPrices, Xe as sameClosedBars, qe as scaleFormat, tn as sessionBreakIndexes, $n as snapPrice, Be as ticksKey, N as timeAfter, ze as timeTicks, z as timeToLogical, L as timeToSeconds, F as toLineWidth, w as toTime, yo as useTradeChart, Ht as wheelIntent, Vt as wheelPixels, Zt as withoutWeekends, At as xToLogical, pe as zoneOffsetSeconds, Ye as zoomPriceRange, Gt as zoomSpan };
