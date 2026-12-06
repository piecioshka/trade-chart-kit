"use client";
import { AreaSeries as e, BarSeries as t, BaselineSeries as n, CandlestickSeries as r, CrosshairMode as i, HistogramSeries as a, LineSeries as o, LineStyle as s, LineType as c, PriceScaleMode as l, createChart as u, createSeriesMarkers as d, createTextWatermark as f } from "lightweight-charts";
import { Fragment as p, jsx as m, jsxs as h } from "react/jsx-runtime";
import { useEffect as g, useRef as ee, useState as te } from "react";
// src/palette.ts
var ne = (e) => [
	1,
	3,
	5
].map((t) => Number.parseInt(e.slice(t, t + 2), 16)), re = (e) => `#${e.map((e) => Math.round(e).toString(16).padStart(2, "0")).join("")}`;
function ie(e, t) {
	let n = t > 0 ? 255 : 0, r = Math.abs(t);
	return re(ne(e).map((e) => e + (n - e) * r));
}
function ae(e, t) {
	let [n, r, i] = ne(e);
	return `rgba(${n}, ${r}, ${i}, ${Math.max(0, Math.min(100, t)) / 100})`;
}
function _(e, t) {
	let n = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(e);
	if (!n) return ae(e, t);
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
	let [t = 0, n = 0, r = 0] = ne(e).map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function ce(e) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) return "#ffffff";
	let t = se(e), n = 1.05 / (t + .05);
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
}, v = 86400, y = (e) => String(e).padStart(2, "0"), fe = /* @__PURE__ */ new Map();
function pe(e, t) {
	let n = fe.get(t);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: t,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric"
	}), fe.set(t, n));
	let r = Object.fromEntries(n.formatToParts(/* @__PURE__ */ new Date(e * 1e3)).map((e) => [e.type, Number(e.value)]));
	return {
		year: r.year ?? 1970,
		month: r.month ?? 1,
		day: r.day ?? 1,
		hour: r.hour ?? 0,
		minute: r.minute ?? 0
	};
}
function b(e, t) {
	let { year: n, month: r, day: i, hour: a, minute: o } = pe(e, t);
	return Date.UTC(n, r - 1, i, a, o) / 1e3;
}
function x(e, t) {
	let n = Math.floor(e / 60) * 60;
	return b(n, t) - n;
}
function me(e, t) {
	let n = b(e, t), r = Math.floor(n / v) * v;
	return r - x(r - x(e, t), t);
}
function he(e) {
	let t = /* @__PURE__ */ new Map(), n = (t) => b(t, e) - t;
	return (r) => {
		let i = Math.floor(r / v) * v, a = t.get(i);
		if (a === void 0) {
			let e = n(i);
			a = e === n(i + v) ? e : null, t.set(i, a);
		}
		return a === null ? b(r, e) : r + a;
	};
}
function ge(e, t) {
	let { year: n, month: r, day: i } = pe(e, t);
	return `${n}-${y(r)}-${y(i)}`;
}
function S(e, t) {
	let { hour: n, minute: r } = pe(e, t);
	return `${ge(e, t)} ${y(n)}:${y(r)}`;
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
function be(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return t.getUTCFullYear() * 12 - 23640 + t.getUTCMonth();
}
function A(e) {
	return Date.UTC(1970, e, 1) / 1e3;
}
function xe(e) {
	let t = be(e), n = A(t);
	return t + (e - n) / (A(t + 1) - n);
}
function j(e, t, n, r) {
	if (O(n)) {
		let r = xe(e) + t * n / w, i = Math.floor(r), a = A(i);
		return a + (r - i) * (A(i + 1) - a);
	}
	if (!r) return e + t * n;
	let i = ye(e) + t * n, a = Math.floor(i / D);
	return ve + a * E + (i - a * D);
}
function Se(e, t, n, r) {
	return O(n) ? (xe(t) - xe(e)) * w / n : (r ? ye(t) - ye(e) : t - e) / n;
}
function Ce(e, t) {
	if (O(t)) {
		let n = t / w;
		return A(Math.floor(be(e) / n) * n);
	}
	let n = t % E === 0 ? ve : 0;
	return Math.floor((e - n) / t) * t + n;
}
function we(e, t) {
	return O(t) ? A(be(e) + t / w) : e + t;
}
// src/time/timeTicks.ts
var Te = 60, Ee = 3600, M = 24 * Ee, N = 30 * M, De = 12 * N, Oe = 12, ke = [
	...[
		1,
		2,
		5,
		10,
		15,
		30
	].map((e) => e * Te),
	...[
		1,
		2,
		3,
		4,
		6,
		12
	].map((e) => e * Ee),
	...[
		1,
		2,
		5,
		7,
		14
	].map((e) => e * M),
	...[
		1,
		2,
		4,
		6
	].map((e) => e * N),
	...[
		1,
		2,
		5,
		10
	].map((e) => e * De)
], P = {
	time: 0,
	day: 1,
	month: 2,
	year: 3
};
function Ae(e) {
	let t = (t) => Math.abs(Math.log(t / e));
	return ke.reduce((e, n) => t(n) < t(e) ? n : e);
}
function je(e, t, n) {
	let r = [];
	for (let i = Math.ceil(e / n) * n; i <= t; i += n) r.push(i);
	return r;
}
function Me(e, t, n, r) {
	let i = new Date(Date.UTC(n, t + 1, 0)).getUTCDate(), a = [];
	for (let t = 0; t < i - r / 2; t += r) a.push(e + t * M);
	return a;
}
function Ne(e, t, n) {
	if (n < M) return je(e, t, n);
	let r = [], i = /* @__PURE__ */ new Date(e * 1e3), a = i.getUTCFullYear();
	for (let e = i.getUTCMonth();; e += 1) {
		let i = Date.UTC(a, e, 1) / 1e3;
		if (i > t) return r;
		n < N ? r.push(...Me(i, e, a, n / M)) : (a * 12 + e) % (n / N) === 0 && r.push(i);
	}
}
function Pe(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return e % M === 0 ? t.getUTCDate() === 1 ? t.getUTCMonth() === 0 ? P.year : P.month : P.day : P.time;
}
function Fe({ times: e, barSeconds: t, skipWeekends: n }, r) {
	let i = e.length - 1, a = e[i] ?? 0;
	if (r > a) return i + Math.ceil(Se(a, r, t, n));
	let o = 0, s = i;
	for (; o < s;) {
		let t = Math.floor((o + s) / 2);
		(e[t] ?? 0) < r ? o = t + 1 : s = t;
	}
	return o;
}
function Ie(e) {
	let { times: t, barSeconds: n, skipWeekends: r, months: i, timeZone: a } = e, o = t.length - 1, s = t[o], c = Math.max(0, Math.ceil(e.from)), l = Math.floor(e.to);
	if (s === void 0 || l < c) return [];
	let u = (e) => t[e] ?? j(s, e - o, n, r), d = (e.to - e.from) * n * (r ? 1.4 : 1), f = Ae(Math.max(n, d / Math.max(1, Math.min(Oe, e.fits)))), p = b(u(c), a), m = b(u(l), a), h = p - u(c), g = /* @__PURE__ */ new Map();
	return Ne(p, m, f).forEach((t) => {
		if (t < p || t > m) return;
		let n = t - h, r = Fe(e, t - (b(n, a) - n)), o = Pe(t), s = g.get(r);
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
var Le = (e) => [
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
].join(), Re = 60, ze = 8, Be = 6, Ve = class {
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
			fits: Math.floor(e / Re)
		}, i = Le(r);
		i !== this.key && (this.key = i, this.ticks = Ie(r));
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
			l < 0 || u > t || c.some((e) => l < e.right + ze && u > e.left - ze) || (c.push({
				left: l,
				right: u
			}), e.fillText(a.text, n, Be + r / 4 + r / 2));
		});
	}
	drawGrid(e, t, n) {
		let { grid: r, gridColor: i } = this.state;
		r.visible && (e.strokeStyle = i, e.lineWidth = 1, e.setLineDash(_e(r.dash, 1)), e.beginPath(), this.visible(t).forEach(({ x: t }) => {
			e.moveTo(Math.round(t) + .5, 0), e.lineTo(Math.round(t) + .5, n);
		}), e.stroke(), e.setLineDash([]));
	}
}, He = " ", F = (e, t) => ` ${e.toFixed(t)} `;
function Ue(e) {
	return {
		type: "custom",
		minMove: 10 ** -e,
		formatter: (t) => F(t, e)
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
	return t === void 0 || !i || !a ? null : t < 0 ? a.time : j(i.time, Math.round(t - (e.length - 1)), n, r);
}
function Ze(e, t) {
	let n = e[0];
	return {
		tail: n !== void 0 && t[0]?.time === n.time && (t.length === e.length || t.length === e.length + 1),
		prepend: e.length > 0 && t.length > e.length && t.at(-1)?.time === e.at(-1)?.time
	};
}
// src/primitives/barCountdown.ts
var Qe = 60, R = 3600, $e = 24 * R, et = 5, tt = (e) => e.replace(/\d/g, "0"), z = (e) => String(e).padStart(2, "0");
function nt(e) {
	let t = Math.max(0, Math.floor(e));
	if (t >= $e) return `${Math.floor(t / $e)}d ${z(Math.floor(t % $e / R))}h`;
	let n = Math.floor(t / R), r = `${z(Math.floor(t % R / Qe))}:${z(t % Qe)}`;
	return n > 0 ? `${z(n)}:${r}` : r;
}
function rt(e) {
	let t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(e), n = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(e), [r, i, a] = t ? t.slice(1, 4).map((e) => Number.parseInt(e, 16)) : n?.slice(1, 4).map(Number) ?? [
		0,
		0,
		0
	];
	return .199 * (r ?? 0) + .687 * (i ?? 0) + .114 * (a ?? 0) > 160 ? "#000000" : "#ffffff";
}
var it = class {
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
			return e === null ? "" : " " + tt(nt(e));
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
		let r = we(t.time, n) - Date.now() / 1e3;
		return r < -60 ? null : r;
	}
	draw(e) {
		let { last: t } = this.state, n = this.params, r = this.secondsLeft();
		if (!t || !n || r === null) return;
		let { series: i, chart: a } = n, o = i.priceToCoordinate(t.close);
		if (o === null) return;
		let s = this.state.fixed || (t.close >= t.open ? this.state.up : this.state.down), { fontSize: c, fontFamily: l } = a.options().layout, u = c / 12 * 5, d = c + 2 * (c / 12 * 2.5), f = i.priceFormatter().format(t.close), p = nt(r);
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
		let { y: i, text: a, padding: o, labelHeight: s } = r, c = Math.ceil(e.measureText(r.priceText.replace(/[2-9]/g, "0")).width), l = Math.ceil(e.measureText(tt(a)).width), u = e.measureText(" ").width, d = (e) => Math.round((1 + o * 2 + e + et) * t), f = d(c), p = Math.max(1, Math.floor(n)), m = Math.round(s * n);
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
		e.font = `${l * n}px ${u}`, e.fillStyle = rt(c), e.globalAlpha = .75, e.textAlign = "left", e.textBaseline = "middle";
		let d = e.measureText(o), f = ((d.actualBoundingBoxAscent || 0) - (d.actualBoundingBoxDescent || 0)) / 2;
		e.fillText(o, (et + s + i) * t, a + r / 2 + f);
	}
}, at = class {
	params = null;
	point = null;
	background = "#4c525e";
	views = [{
		coordinate: () => this.coordinate() ?? 0,
		text: () => this.point?.text ?? "",
		textColor: () => rt(this.background),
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
function ot(e, t) {
	if (!t) return e;
	let n = Math.max(0, Math.floor(t.from)), r = Math.min(e.length - 1, Math.ceil(t.to));
	return r < n ? [] : e.slice(n, r + 1);
}
function st(e) {
	if (e.length === 0) return null;
	let t = -1e400, n = 1e400;
	for (let r of e) t = Math.max(t, r.high), n = Math.min(n, r.low);
	return {
		high: t,
		low: n
	};
}
var ct = class {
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
				e.fillStyle = this.color, e.beginPath(), e.roundRect(c, i - o / 2, s, o, 2), e.fill(), e.fillStyle = ce(this.color), e.fillText(r, c + a, i);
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
		let e = st(this.mode === "visible" ? ot(this.candles, this.range) : this.candles);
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
}, lt = 5;
function ut(e) {
	let t = [...e].sort((e, t) => e - t), n = t.slice(1).map((e, n) => e - (t[n] ?? e)).filter((e) => e > 0);
	if (n.length === 0) return [];
	let r = Math.min(...n), i = 10 ** (Math.floor(Math.log10(r) + 1e-6) + 1);
	return e.filter((e) => Math.abs(e / i - Math.round(e / i)) < 1e-6);
}
var dt = class {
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
				this.prices = this.showsPrices() ? ut(t) : [];
				let n = new Set(this.prices);
				return t.map((t) => n.has(t) ? "" : F(t, e));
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
		let o = Math.round(lt + n / 12 * lt);
		this.prices.forEach((n) => {
			let r = t.series.priceToCoordinate(n);
			if (r === null) return;
			let i = n.toFixed(this.precision), s = e.measureText(i), c = (s.actualBoundingBoxAscent - s.actualBoundingBoxDescent) / 2;
			e.fillText(i, o + a, r + c);
		});
	}
}, ft = 20, pt = ({ from: e, to: t }, n) => {
	let r = (e) => Math.log10(e + 10 ** -n) + n;
	return {
		from: r(e),
		to: r(t)
	};
};
function mt(e, t) {
	e.setVisibleRange(pt(t, ft));
	let n = e.getVisibleRange();
	if (!n) return;
	let r = Math.round(Math.log10(n.to / t.to));
	e.setVisibleRange(pt(t, ft - r));
}
var ht = class {
	last = null;
	zoom(e, t) {
		let { mode: n } = e.options(), r = e.getVisibleRange();
		if (!r || (n === l.Normal && e.setVisibleRange(Ge(r, t, !1)), n !== l.Logarithmic)) return;
		let i = Ge(this.last?.reported.from === r.from && this.last.reported.to === r.to && this.last ? this.last.exact : r, t, !0);
		mt(e, i);
		let a = e.getVisibleRange();
		this.last = a && {
			exact: i,
			reported: a
		};
	}
}, gt = [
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
], _t = gt.flat(), vt = (e) => _t.some((t) => t === e);
function yt(e) {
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
var B = (e) => e;
function bt(e, t) {
	let n = e.logicalToCoordinate(B(t)), r = e.logicalToCoordinate(B(t + 1));
	return n === null || r === null ? null : r - n;
}
function xt(e, t) {
	let n = Math.floor(t), r = e.logicalToCoordinate(B(n)), i = bt(e, n);
	return r === null || i === null ? null : r + (t - n) * i;
}
function St(e, t) {
	let n = e.coordinateToLogical(t);
	if (n === null) return null;
	let r = e.logicalToCoordinate(B(n)), i = bt(e, n);
	return r === null || !i ? null : n + (t - r) / i;
}
// src/math/crosshairBus.ts
function Ct() {
	let e = /* @__PURE__ */ new Set();
	return {
		publish: (t, n) => e.forEach((e) => e(t, n)),
		subscribe(t) {
			return e.add(t), () => e.delete(t);
		}
	};
}
// src/wheelZoom.ts
var wt = .002, Tt = .0015, Et = 100, Dt = 5, Ot = .9, kt = 33, At = 400, jt = 30, Mt = .01;
function Nt(e, t) {
	return t === 1 ? e * kt : t === 2 ? e * At : e;
}
function Pt(e) {
	return e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? "pan" : e.metaKey || e.ctrlKey ? "zoom-cursor" : "zoom-last";
}
function Ft(e, t) {
	return (n) => e + Math.max(t, Ot * n) + .5;
}
function It(e, t, n) {
	let r = e, i = t;
	for (let e = 0; e < jt; e += 1) {
		let e = (r + i) / 2;
		n(e) ? r = e : i = e;
	}
	return r;
}
function Lt(e, t, n, r, i = 5) {
	let a = e.to - e.from;
	if (!(a > 0) || !Number.isFinite(t)) return e;
	let o = Math.min(e.to, Math.max(e.from, t)), s = (o - e.from) / a, c = a * Math.exp(n * wt);
	c = Math.max(c, Math.min(a, i));
	let l = Math.min(r.min, e.from);
	s > 0 && (c = Math.min(c, (o - l) / s));
	let u = (t) => o + (1 - s) * t <= Math.max(r.maxRight(t), e.to) + Mt;
	c > a && !u(c) && (c = It(a, c, u));
	let d = o - s * c;
	return {
		from: d,
		to: d + c
	};
}
function Rt(e, t) {
	let n = t(e.to - e.from), r = e.to - n;
	return r <= Mt ? e : {
		from: e.from - r,
		to: n
	};
}
function zt(e, t, n) {
	return e.to - (n - 1 - t) * (e.to - e.from) / n;
}
// src/time/weekends.ts
var Bt = 86400, Vt = 4;
function V(e) {
	let t = (Math.floor(e / Bt) + Vt) % 7;
	return t === 0 || t === 6;
}
function Ht(e, t, n) {
	if (!k(t)) return [];
	let r = t < Bt ? he(n) : (e) => e, i = [];
	return e.forEach((e, t) => {
		if (!V(r(e))) return;
		let n = i.at(-1);
		n && n[1] === t - 1 ? n[1] = t : i.push([t, t]);
	}), i;
}
function Ut(e, t) {
	return k(t) ? e.filter((e) => !V(e.time)) : e;
}
function Wt(e, t, n) {
	let r = e[t], i = e[n];
	return r === void 0 || i === void 0 ? [] : [{
		before: e[t - 1],
		first: r,
		last: i,
		after: e[n + 1]
	}];
}
var Gt = class {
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
		let r = Ht(e, t, n);
		this.spans = r.flatMap(([t, n]) => Wt(e, t, n)), this.params?.requestUpdate();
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
}, Kt = 86400;
function qt(e) {
	return e < Kt;
}
function Jt(e, t, n, r = !1) {
	if (!qt(t)) return [];
	let i = he(n), a = e.map(i), o = (e) => Math.floor(e / Kt);
	return a.flatMap((e, t) => {
		let n = a[t - 1];
		return n !== void 0 && o(n) !== o(e) && !(r && V(e)) ? [t] : [];
	});
}
var Yt = class {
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
		this.pairs = Jt(e, t, n, r).flatMap((t) => {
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
}, Xt = 5.81;
function Zt() {
	let e = new Path2D();
	e.arc(6.5, 6.5, 6.5, 0, Math.PI * 2), e.arc(6.5, 6.5, 5.3, 0, Math.PI * 2);
	let t = new Path2D();
	return t.rect(5.9, 3.2, 1.2, 6.6), t.rect(3.2, 5.9, 6.6, 1.2), [e, t];
}
var Qt;
function $t() {
	return Qt ??= Zt(), Qt;
}
var en = "M9.35359 1.35359C9.11789 1.11789 8.88219 0.882187 8.64648 0.646484L5.00004 4.29293L1.35359 0.646484C1.11791 0.882212 0.882212 1.11791 0.646484 1.35359L4.29293 5.00004L0.646484 8.64648C0.882336 8.88204 1.11804 9.11774 1.35359 9.35359L5.00004 5.70714L8.64648 9.35359C8.88217 9.11788 9.11788 8.88217 9.35359 8.64649L5.70714 5.00004L9.35359 1.35359Z", tn;
function nn() {
	return tn ??= new Path2D(en), tn;
}
// node_modules/@tradingview/lwc-toolkit/dist/delegate.js
var H = class {
	constructor() {
		Object.defineProperty(this, "_listeners", {
			enumerable: !0,
			configurable: !0,
			writable: !0,
			value: []
		});
	}
	subscribe(e, t, n) {
		let r = {
			callback: e,
			linkedObject: t,
			singleshot: n === !0
		};
		this._listeners.push(r);
	}
	unsubscribe(e) {
		let t = this._listeners.findIndex((t) => e === t.callback);
		t > -1 && this._listeners.splice(t, 1);
	}
	unsubscribeAll(e) {
		this._listeners = this._listeners.filter((t) => t.linkedObject !== e);
	}
	fire(e) {
		let t = [...this._listeners];
		this._listeners = this._listeners.filter((e) => !e.singleshot), t.forEach((t) => t.callback(e));
	}
	hasListeners() {
		return this._listeners.length > 0;
	}
	destroy() {
		this._listeners = [];
	}
};
// src/alerts/plugin/mouse.ts
function U(e) {
	return e.shiftKey || e.altKey || e.ctrlKey || e.metaKey;
}
var rn = class {
	_chart = void 0;
	_series = void 0;
	_unSubscribers = [];
	_clicked = new H();
	_mouseMoved = new H();
	_pressed = new H();
	_pointerMoved = new H();
	_released = new H();
	attached(e, t) {
		this._chart = e, this._series = t;
		let n = this._chart.chartElement();
		this._addMouseEventListener(n, "mouseleave", this._mouseLeave), this._addMouseEventListener(n, "mousemove", this._mouseMove), this._addMouseEventListener(n, "click", this._mouseClick), this._addPointerListener(n, "pointerdown", (e) => {
			let t = this._determineMousePosition(e);
			t && this._pressed.fire({
				position: t,
				event: e
			});
		}), this._addPointerListener(n, "pointermove", (e) => {
			let t = this._determineMousePosition(e);
			t && this._pointerMoved.fire(t);
		});
		for (let e of ["pointerup", "pointercancel"]) this._addPointerListener(n, e, (e) => {
			let t = this._determineMousePosition(e);
			t && this._released.fire({
				position: t,
				event: e
			});
		});
	}
	_addPointerListener(e, t, n) {
		e.addEventListener(t, n, { capture: !0 }), this._unSubscribers.push(() => {
			e.removeEventListener(t, n, { capture: !0 });
		});
	}
	pressed() {
		return this._pressed;
	}
	pointerMoved() {
		return this._pointerMoved;
	}
	released() {
		return this._released;
	}
	detached() {
		this._series = void 0, this._clicked.destroy(), this._mouseMoved.destroy(), this._pressed.destroy(), this._pointerMoved.destroy(), this._released.destroy(), this._unSubscribers.forEach((e) => {
			e();
		}), this._unSubscribers = [];
	}
	clicked() {
		return this._clicked;
	}
	mouseMoved() {
		return this._mouseMoved;
	}
	_addMouseEventListener(e, t, n) {
		let r = n.bind(this);
		e.addEventListener(t, r), this._unSubscribers.push(() => {
			e.removeEventListener(t, r);
		});
	}
	_mouseLeave() {
		this._mouseMoved.fire(null);
	}
	_mouseMove(e) {
		this._mouseMoved.fire(this._determineMousePosition(e));
	}
	_mouseClick(e) {
		U(e) || this._clicked.fire(this._determineMousePosition(e));
	}
	_determineMousePosition(e) {
		if (!this._chart || !this._series) return null;
		let t = this._chart.chartElement(), n = t.getBoundingClientRect(), r = this._series.priceScale().width(), i = this._chart.timeScale().height(), a = e.clientX - n.x, o = e.clientY - n.y, s = o > t.clientHeight - i, c = t.clientWidth - r - a;
		return {
			x: a,
			y: o,
			xPositionRelativeToPriceScale: c,
			overPriceScale: c < 0,
			overTimeScale: s
		};
	}
}, an = class {
	_data = null;
	update(e) {
		this._data = e;
	}
};
// node_modules/@tradingview/lwc-toolkit/dist/dimensions/positions.js
function on(e) {
	return Math.floor(e * .5);
}
function W(e, t, n = 1, r) {
	let i = Math.round(t * e), a = r ? n : Math.round(n * t);
	return {
		position: i - on(a),
		length: a
	};
}
// src/alerts/plugin/pane-renderer.ts
var sn = class extends an {
	draw(e) {
		e.useBitmapCoordinateSpace((e) => {
			this._data && (this._drawAlertLines(e), this._data.alerts.some((e) => e.showHover && e.hoverRemove) || this._drawCrosshairLabelButton(e), this._drawAlertLabel(e));
		});
	}
	_drawHorizontalLine(e, t) {
		let n = e.context;
		try {
			let r = W(t.y, e.verticalPixelRatio, t.lineWidth), i = r.position + r.length / 2;
			n.save(), n.beginPath(), n.lineWidth = Math.max(1, Math.round(t.lineWidth * e.verticalPixelRatio)), n.strokeStyle = t.color, n.lineCap = "round", n.setLineDash((t.dash ?? [4, 4]).map((t) => t * e.horizontalPixelRatio)), n.moveTo(0, i), n.lineTo(t.width * e.horizontalPixelRatio, i), n.stroke();
		} finally {
			n.restore();
		}
	}
	_drawAlertLines(e) {
		if (!this._data?.alerts) return;
		let t = this._data.color;
		this._data.alerts.forEach((n) => {
			this._drawHorizontalLine(e, {
				width: e.mediaSize.width,
				lineWidth: (this._data?.lineWidth ?? 1) + +!!n.selected,
				color: t,
				y: n.y,
				dash: this._data?.dash
			});
		});
	}
	_calculateLabelWidth(e) {
		return 44 + e * Xt;
	}
	_drawAlertLabel(e) {
		if (!this._data?.alerts) return;
		let t = e.context, n = this._data.alerts.find((e) => e.showHover);
		if (!n || !n.showHover) return;
		let r = this._calculateLabelWidth(n.text.length), i = W(e.mediaSize.width / 2, e.horizontalPixelRatio, r), a = W(n.y, e.verticalPixelRatio, 20);
		t.save();
		try {
			let r = 4 * e.horizontalPixelRatio;
			t.beginPath(), t.roundRect(i.position, a.position, i.length, a.length, r), t.fillStyle = this._data.colors.labelBackground, t.fill();
			let o = i.position + i.length - 26 * e.horizontalPixelRatio;
			n.hoverRemove && (t.beginPath(), t.roundRect(o, a.position, 26 * e.horizontalPixelRatio, a.length, [
				0,
				r,
				r,
				0
			]), t.fillStyle = this._data.colors.removeHover, t.fill()), t.beginPath();
			let s = W(o / e.horizontalPixelRatio, e.horizontalPixelRatio, 1);
			t.fillStyle = this._data.colors.divider, t.fillRect(s.position, a.position, s.length, a.length), t.beginPath(), t.roundRect(i.position, a.position, i.length, a.length, r), t.strokeStyle = this._data.colors.labelText, t.lineWidth = +e.horizontalPixelRatio, t.stroke(), t.beginPath(), t.fillStyle = this._data.colors.labelText, t.textBaseline = "middle", t.font = `${Math.round(12 * e.verticalPixelRatio)}px sans-serif`, t.fillText(n.text, i.position + 9 * e.horizontalPixelRatio, n.y * e.verticalPixelRatio), t.beginPath(), t.translate(o + e.horizontalPixelRatio * 17 / 2, (n.y - 5) * e.verticalPixelRatio);
			let c = .9 * e.horizontalPixelRatio;
			t.scale(c, c), t.fillStyle = this._data.colors.labelText, t.fill(nn(), "evenodd");
		} finally {
			t.restore();
		}
	}
	_drawCrosshairLabelButton(e) {
		this._data?.button && this._data?.crosshair && this._drawLabel(e, {
			width: e.mediaSize.width,
			labelHeight: 21,
			y: this._data.crosshair.y,
			roundedCorners: [
				2,
				0,
				0,
				2
			],
			icon: this._data.button.crosshairLabelIcon,
			iconScaling: 1,
			padding: {
				left: 4,
				top: 4
			},
			color: this._data.button.hovering ? this._data.colors.buttonHover : this._data.colors.button
		});
	}
	_drawLabel(e, t) {
		let n = e.context;
		try {
			n.save(), n.beginPath();
			let r = W(t.y, e.verticalPixelRatio, t.labelHeight), i = (t.width - 22) * e.horizontalPixelRatio;
			n.roundRect(i, r.position, 21 * e.horizontalPixelRatio, r.length, cn(t.roundedCorners, e.horizontalPixelRatio)), n.fillStyle = t.color, n.fill(), n.beginPath(), n.translate(i + t.padding.left * e.horizontalPixelRatio, r.position + t.padding.top * e.verticalPixelRatio), n.scale(t.iconScaling * e.horizontalPixelRatio, t.iconScaling * e.verticalPixelRatio), n.fillStyle = this._data?.colors.onMain ?? "#FFFFFF", t.icon.forEach((e) => {
				n.beginPath(), n.fill(e, "evenodd");
			});
		} finally {
			n.restore();
		}
	}
};
function cn(e, t) {
	return typeof e == "number" ? e * t : e.map((e) => e * t);
}
// src/alerts/plugin/price-scale-pane-renderer.ts
var ln = class extends an {
	draw(e) {
		e.useBitmapCoordinateSpace((e) => {
			this._data && this._drawAlertMarkers(e);
		});
	}
	_drawAlertMarkers(e) {
		if (!this._data?.alerts) return;
		let t = e.context, n = e.horizontalPixelRatio, r = e.verticalPixelRatio;
		t.save();
		try {
			t.fillStyle = this._data.colors.marker, this._data.alerts.forEach((e) => {
				t.beginPath(), t.moveTo(+n, (e.y - 5) * r), t.lineTo(9 * n, e.y * r), t.lineTo(+n, (e.y + 5) * r), t.closePath(), t.fill();
			});
		} finally {
			t.restore();
		}
	}
}, un = class {
	_renderer;
	constructor(e) {
		this._isPriceScale = e, this._renderer = e ? new ln() : new sn();
	}
	_isPriceScale;
	zOrder() {
		return this._isPriceScale ? "normal" : "top";
	}
	renderer() {
		return this._renderer;
	}
	update(e) {
		this._renderer.update(e);
	}
}, dn = {
	main: "#131722",
	hover: "#50535E",
	onMain: "#FFFFFF",
	labelBackground: "#FFFFFF",
	labelText: "#131722",
	removeHover: "#F0F3FA",
	divider: "#F1F3FB",
	marker: "#131722",
	button: "#131722",
	buttonHover: "#50535E"
}, fn = 5, pn = 2, mn = class {
	_chart = void 0;
	_series = void 0;
	_mouseHandlers;
	_paneViews = [];
	_pricePaneViews = [];
	_lastMouseUpdate = null;
	_currentCursor = null;
	_alerts = [];
	_options;
	_colors = dn;
	_requestUpdate = null;
	_drag = null;
	_suppressClick = !1;
	_inputEnabled = !0;
	_pressOwned = !0;
	constructor(e) {
		this._options = e, this._mouseHandlers = new rn();
	}
	setAlerts(e) {
		this._alerts = [...e].sort((e, t) => t.price - e.price), this._requestUpdate?.();
	}
	setColors(e) {
		this._colors = e, this._requestUpdate?.();
	}
	_lineWidth = 1;
	_dash = [4, 4];
	setLineStyle(e, t) {
		this._lineWidth = e, this._dash = t, this._requestUpdate?.();
	}
	setInputEnabled(e) {
		if (e === this._inputEnabled) return;
		this._inputEnabled = e, this._suppressClick = !1;
		let t = this._drag;
		!e && t && (this._drag = null, this._releaseDrag(t)), this._requestUpdate?.();
	}
	alerts() {
		return this._alerts;
	}
	attached({ chart: e, series: t, requestUpdate: n }) {
		this._chart = e, this._series = t, this._requestUpdate = n, this._paneViews = [new un(!1)], this._pricePaneViews = [new un(!0)], this._mouseHandlers.attached(e, t), this._mouseHandlers.mouseMoved().subscribe((e) => {
			this._lastMouseUpdate = e, n();
		}, this), this._mouseHandlers.pressed().subscribe((e) => this._startDrag(e), this), this._mouseHandlers.pointerMoved().subscribe((e) => {
			this._drag && (Math.abs(e.y - this._drag.startY) > pn && (this._drag.moved = !0), this._lastMouseUpdate = e, n());
		}, this), this._mouseHandlers.released().subscribe((e) => this._endDrag(e), this), this._mouseHandlers.clicked().subscribe((e) => {
			if (this._suppressClick) this._suppressClick = !1;
			else if (this._inputEnabled && this._pressOwned && e && this._series) {
				if (this._isHovering(e)) {
					let t = this._series.coordinateToPrice(e.y);
					t && this._options.onAdd(t, {
						x: e.x,
						y: e.y
					});
				}
				this._hoveringID ? this._options.onRemove(this._hoveringID) : this._isHovering(e) || this._options.onSelect(null);
			}
		}, this);
	}
	_startDrag({ position: e, event: t }) {
		if (this._suppressClick = !1, this._pressOwned = this._inputEnabled && !U(t), !this._pressOwned || t.button !== 0 || !this._chart || this._hoveringID) return;
		let n = this._alertIdAt(e.y);
		if (!n) return;
		t.stopPropagation(), t.preventDefault();
		let r = this._chart.options();
		this._drag = {
			id: n,
			startY: e.y,
			moved: !1,
			pointerId: t.pointerId,
			restore: {
				handleScroll: r.handleScroll,
				handleScale: r.handleScale
			}
		}, this._chart.applyOptions({
			handleScroll: !1,
			handleScale: !1
		}), this._chart.chartElement().setPointerCapture(t.pointerId), this._suppressClick = !0;
	}
	_endDrag({ position: e, event: t }) {
		let n = this._drag;
		if (!n || t.pointerId !== n.pointerId) return;
		this._drag = null, this._releaseDrag(n);
		let r = n.moved ? this._series?.coordinateToPrice(e.y) ?? null : null;
		n.moved || this._options.onSelect(n.id), t.type === "pointerup" && r !== null && this._options.onMove(n.id, r);
	}
	_releaseDrag(e) {
		let t = this._chart?.chartElement();
		t?.hasPointerCapture(e.pointerId) && t.releasePointerCapture(e.pointerId);
		let n = this._chart?.options();
		n?.handleScroll === !1 && n.handleScale === !1 && this._chart?.applyOptions(e.restore), this._requestUpdate?.();
	}
	setSelected(e) {
		this._selectedId = e, this._requestUpdate?.();
	}
	_selectedId = null;
	grabbableAt(e) {
		return this._inputEnabled ? this._hoveringID ? null : this._alertIdAt(e) : null;
	}
	hitsControl(e, t) {
		let n = this._chart?.chartElement(), r = this._series;
		if (!this._inputEnabled || !n || !r || !this._chart) return !1;
		let i = {
			x: e,
			y: t,
			xPositionRelativeToPriceScale: n.clientWidth - r.priceScale().width() - e,
			overPriceScale: !1,
			overTimeScale: t > n.clientHeight - this._chart.timeScale().height()
		};
		return i.overPriceScale = i.xPositionRelativeToPriceScale < 0, this._isHovering(i) || this._onRemoveButton(i);
	}
	_onRemoveButton(e) {
		let t = this._series, n = this._alerts.find(({ id: e }) => e === this._labelID);
		if (!t || !this._chart || !n) return !1;
		let r = t.priceToCoordinate(n.price);
		return r !== null && this._isHoveringRemoveButton(e, this._chart.timeScale().width(), r, this._options.labelText(n).length);
	}
	alertIdAt(e) {
		return this._alertIdAt(e);
	}
	_alertIdAt(e) {
		let t = this._series;
		if (!t) return null;
		let n = null;
		for (let r of this._alerts) {
			let i = t.priceToCoordinate(r.price);
			if (i === null) continue;
			let a = Math.abs(i - e);
			a > fn || (!n || a < n.distance) && (n = {
				id: r.id,
				distance: a
			});
		}
		return n?.id ?? null;
	}
	detached() {
		this._mouseHandlers.pressed().unsubscribeAll(this), this._mouseHandlers.pointerMoved().unsubscribeAll(this), this._mouseHandlers.released().unsubscribeAll(this), this._mouseHandlers.mouseMoved().unsubscribeAll(this), this._mouseHandlers.clicked().unsubscribeAll(this), this._mouseHandlers.detached(), this._series = void 0, this._requestUpdate = null;
	}
	paneViews() {
		return this._paneViews;
	}
	priceAxisPaneViews() {
		return this._pricePaneViews;
	}
	updateAllViews() {
		let e = this.alerts(), t = this._calculateRendererData(e, this._lastMouseUpdate);
		this._currentCursor = null;
		let n = this._lastMouseUpdate, r = t?.alerts.some((e) => e.showHover && e.hoverRemove);
		this._inputEnabled ? this._drag || !r && n && !n.overPriceScale && this._alertIdAt(n.y) !== null ? this._currentCursor = "ns-resize" : (t?.button?.hovering || r) && (this._currentCursor = "pointer") : this._currentCursor = null, this._paneViews.forEach((e) => e.update(t)), this._pricePaneViews.forEach((e) => e.update(t));
	}
	hitTest() {
		return this._currentCursor ? {
			cursorStyle: this._currentCursor,
			externalId: "user-alerts-primitive",
			zOrder: "top"
		} : null;
	}
	_isHovering(e) {
		return !!(e && e.xPositionRelativeToPriceScale >= 1 && e.xPositionRelativeToPriceScale < 21);
	}
	_isHoveringRemoveButton(e, t, n, r) {
		if (!e || !t || Math.abs(e.y - n) > 10) return !1;
		let i = (t + (44 + r * Xt) - 26) * .5;
		return Math.abs(e.x - i) <= 13;
	}
	_hoveringID = "";
	_labelID = "";
	_calculateRendererData(e, t) {
		let n = this._series;
		if (!n) return null;
		let r = n.priceFormatter(), i = t && !t.overTimeScale && !t.overPriceScale, a = i && this._inputEnabled, o = t && n.coordinateToPrice(t.y), s = r.format(o ?? -100), c = 1e400, l = -1, u = e.map((e, r) => {
			let i = this._drag?.id === e.id && this._drag.moved && t ? t.y : n.priceToCoordinate(e.price) ?? -100;
			if (t?.y && i >= 0) {
				let e = Math.abs(t.y - i);
				e < c && (l = r, c = e);
			}
			return {
				y: i,
				showHover: !1,
				selected: e.id === this._selectedId,
				price: e.price,
				id: e.id
			};
		});
		this._hoveringID = "";
		let d = l >= 0 ? u[l] : void 0, f = d !== void 0 && d.id === this._labelID && c <= 10, p = this._inputEnabled && !this._drag && d !== void 0 && (c < 5 || f);
		if (this._labelID = p && d ? d.id : "", p && d !== void 0) {
			let e = this._chart?.timeScale().width() ?? 0, n = this._options.labelText(d), r = this._isHoveringRemoveButton(t, e, d.y, n.length);
			u[l] = {
				...d,
				showHover: !0,
				text: n,
				hoverRemove: r
			}, r && (this._hoveringID = d.id);
		}
		return {
			alerts: u,
			button: a ? {
				hovering: this._isHovering(t),
				hoverColor: this._colors.hover,
				crosshairLabelIcon: $t()
			} : null,
			color: this._colors.main,
			lineWidth: this._lineWidth,
			dash: this._dash,
			colors: this._colors,
			crosshair: i ? {
				y: t.y,
				text: s
			} : null
		};
	}
};
// src/alerts/alertsFeature.ts
function hn(e) {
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
		buttonHover: ie(e.crosshairLabel, .15)
	};
}
function gn(e, t) {
	return t.alertLines ? e.map(({ id: e, price: t }) => ({
		id: e,
		price: t
	})) : [];
}
var _n = class {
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
			if (!this.inputEnabled() || U(e.event)) return !1;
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
		let t = (this.options.createPlugin ?? vn)(this.pluginOptions());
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
		e.setInputEnabled(n.alertInput), !n.alertInput && this.held && !this.heldReleased && (this.heldReleased = !0, this.options.extensions.releaseInput()), e.setColors(hn(t)), e.setLineStyle(n.alertLineWidth, _e(n.alertLineDash, n.alertLineWidth)), e.setAlerts(gn(this.alerts, n));
	}
	alertIdAt(e) {
		return !this.plugin || e < 0 || e > this.options.state().paneHeight ? null : this.plugin.alertIdAt(e);
	}
	onLine({ x: e, y: t }) {
		return this.inPlot(e) ? this.alertIdAt(t) : null;
	}
	grabs({ x: e, y: t, event: n }) {
		return !this.inputEnabled() || U(n) || n.button !== 0 || !this.inPlot(e) || !this.plugin ? !1 : this.plugin.hitsControl(e, t) ? !0 : this.alertIdAt(t) !== null && this.plugin.grabbableAt(t) !== null;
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
}, vn = (e) => new mn(e);
// src/core/candleUpdates.ts
function yn(e, t) {
	let { tail: n, prepend: r } = Ze(e, t);
	return n ? t.length === e.length ? "tick" : "append" : r ? "prepend" : "reset";
}
// src/core/priceSeries.ts
var G = {
	solid: s.Solid,
	dashed: s.Dashed,
	dotted: s.Dotted
}, bn = /* @__PURE__ */ new Set([
	"line",
	"step",
	"lineMarkers",
	"area",
	"baseline"
]), xn = (e) => e === "candles" || e === "hollow" || e === "footprint", K = (e) => ({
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
function Sn(e, t, n) {
	let r = {
		time: C(e.time),
		value: e.close
	};
	if (t !== "columns") return r;
	let i = e.close >= e.open ? n.up : n.down;
	return {
		...r,
		color: _(i, 60)
	};
}
function Cn(e, t, n) {
	return e === "heikinAshi" ? yt(t).map(K) : e === "bars" ? t.map(K) : t.map((t) => Sn(t, e, n));
}
var wn = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t,
	borderUpColor: e,
	borderDownColor: t,
	wickUpColor: e,
	wickDownColor: t
}), Tn = ({ up: e, down: t }) => ({
	topLineColor: e,
	topFillColor1: _(e, 28),
	topFillColor2: _(e, 4),
	bottomLineColor: t,
	bottomFillColor1: _(t, 4),
	bottomFillColor2: _(t, 28)
}), En = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t
}), Dn = ({ line: e }) => ({
	lineColor: e,
	topColor: _(e, 28),
	bottomColor: _(e, 2)
}), On = ({ line: e }) => ({ color: e });
function J(e, t) {
	return (n, r) => n.addSeries(o, {
		...On(r),
		lineType: e,
		pointMarkersVisible: t
	}, 0);
}
var kn = {
	bars: (e, n) => e.addSeries(t, {
		...En(n),
		thinBars: !1
	}, 0),
	heikinAshi: (e, t) => e.addSeries(r, wn(t), 0),
	area: (t, n) => t.addSeries(e, Dn(n), 0),
	baseline: (e, t, r) => e.addSeries(n, {
		baseValue: {
			type: "price",
			price: Ye(r)
		},
		...Tn(t)
	}, 0),
	columns: (e) => e.addSeries(a, {}, 0),
	line: J(c.Simple, !1),
	lineMarkers: J(c.Simple, !0),
	step: J(c.WithSteps, !1)
};
function An(e, t, n, r) {
	return (kn[t] ?? J(c.Simple, !1))(e, n, r);
}
var jn = {
	bars: En,
	heikinAshi: wn,
	area: Dn,
	baseline: Tn,
	columns: () => ({})
};
function Mn(e, t, n, r) {
	let i = (jn[t] ?? On)(n);
	e.applyOptions(i), t === "columns" && e.setData(Cn(t, r, n));
}
var Nn = class {
	bars = Ke([]);
	previous;
	next(e, t) {
		let n = Ke(e);
		return qe(n, this.bars) || (this.bars = n, this.previous = yt(e.slice(0, -1)).at(-1)), Je(this.previous, t);
	}
};
function Pn(e, t, n, r, i) {
	let a = n.at(-1);
	a && (t === "heikinAshi" ? e.update(K(i.next(n, a))) : t === "bars" ? e.update(K(a)) : e.update(Sn(a, t, r)));
}
function Fn(e, t, n, r = !0) {
	let i = !xn(e) || !r, a = e === "hollow" || t.hollow, o = (e) => i ? "transparent" : e;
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
function In(e, t) {
	return {
		priceLineVisible: e.lastPriceLine,
		priceLineWidth: I(e.lastPriceLineWidth),
		priceLineStyle: G[e.lastPriceLineDash],
		lastValueVisible: e.lastPriceLabel,
		priceLineColor: t
	};
}
function Ln(e, t) {
	return bn.has(e) ? {
		lineWidth: I(t.lineChartWidth),
		lineStyle: G[t.lineChartDash]
	} : {};
}
// src/core/corePrimitives.ts
var Rn = (e, t) => _(e.weekend, t.weekendOpacity), zn = (e, t) => !e && k(t);
function Bn({ candles: e, timeframeSeconds: t, timeZone: n, skipWeekends: r }) {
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
var Vn = class {
	series;
	weekends = new Gt();
	sessionBreaks = new Yt();
	timeLabels = new Ve();
	futureTime = new at();
	highLow;
	countdown = new it();
	constructor(e) {
		this.series = e, this.highLow = new ct(e);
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
		let { labels: t, breaks: n, shaded: r } = Bn(e);
		this.timeLabels.update(t), this.countdown.update({ barSeconds: e.timeframeSeconds }), this.sessionBreaks.setBreaks(n.times, n.barSeconds, n.timeZone, n.skipWeekends), this.weekends.setTimes(r, e.timeframeSeconds, e.timeZone);
	}
	setRange(e) {
		this.highLow.setRange(e);
	}
	setFuturePoint(e) {
		this.futureTime.setPoint(e);
	}
	applyPalette(e, t, n) {
		this.sessionBreaks.update({ color: e.sessionBreak }), this.futureTime.setBackground(e.crosshairLabel), this.timeLabels.update({ gridColor: e.grid }), this.weekends.update({ color: Rn(e, n) }), this.highLow.setColor(n.highLowColor ?? e.highLow), this.countdown.update({
			up: t.up,
			down: t.down,
			fixed: e.lastPriceLine
		});
	}
	applyDisplay(e, t) {
		this.highLow.setMode(e.highLowRange), this.highLow.setLine(I(e.highLowWidth), G[e.highLowDash]), this.highLow.setColor(e.highLowColor ?? t.highLow), this.weekends.update({
			visible: e.weekends,
			color: Rn(t, e)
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
function Hn(e) {
	return [...e].sort((e, t) => e.time - t.time).map((e) => ({
		...e,
		time: C(e.time)
	}));
}
// src/core/chartOptions.ts
var Un = 86400, Wn = {
	normal: l.Normal,
	log: l.Logarithmic,
	percent: l.Percentage
}, Y = 1.5;
function Gn(e) {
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
function Kn(e) {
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
var qn = (e, t) => (/* @__PURE__ */ new Date(b(e, t) * 1e3)).getUTCDay();
function Jn(e, t) {
	let { weekdays: n, timeZone: r, timeframeSeconds: i } = t;
	return `${n[qn(e, r)] ?? ""} ${(i < Un ? S : ge)(e, r)}`.trim();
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
}, Yn = class {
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
function Xn(e) {
	let t = !1;
	return () => {
		t || (t = !0, e());
	};
}
// src/core/coreChart.ts
var Zn = () => ({
	down: new X(),
	move: new X(),
	up: new X(),
	click: new X(),
	dblclick: new X()
});
function Qn(e, t) {
	let n = 0, r = e.length - 1, i = -1;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2);
		(e[a]?.time ?? 0) <= t ? (i = a, n = a + 1) : r = a - 1;
	}
	return i;
}
function $n(e, t) {
	let n = e[Qn(e, t)];
	return n?.time === t ? n : null;
}
function er(e, t) {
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
function tr(e, t = {}) {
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
function nr(e) {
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
		Z(t, "pointerdown", l, !0),
		rr(r, "pointerup", u),
		rr(r, "pointercancel", s),
		...i ? [ir(i, "blur", s)] : [],
		Z(t, "pointermove", (e) => c("move", e)),
		Z(t, "pointerleave", () => e.pointerLeft()),
		Z(t, "click", (e) => c("click", e)),
		Z(t, "dblclick", (e) => c("dblclick", e)),
		rr(r, "keydown", f),
		Z(t, "wheel", d, {
			capture: !0,
			passive: !1
		})
	];
	return {
		stop: () => p.forEach((e) => e()),
		release: s
	};
}
function Z(e, t, n, r) {
	return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
}
function rr(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
function ir(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
// src/core/priceLayer.ts
var ar = class {
	chart;
	look;
	onSeriesChange;
	candleSeries;
	typeSeries = null;
	volume = null;
	primitives = new Yn();
	roundPrices = new dt();
	roundPricesAttached = !1;
	heikinAshiTail = new Nn();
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
		this.candleSeries.setData(e.map(K)), this.typeSeries?.setData(Cn(t, e, this.colors())), this.volume?.setData(e.map((e) => q(e, n)));
	}
	updateTail() {
		let { candles: e, chartType: t, palette: n } = this.look(), r = e.at(-1);
		r && (this.candleSeries.update(K(r)), this.volume?.update(q(r, n)), this.typeSeries && Pn(this.typeSeries, t, e, this.colors(), this.heikinAshiTail));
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
		this.candleSeries.applyOptions(Fn(e, t, this.colors(), r));
		let i = In(t, n.lastPriceLine);
		this.candleSeries.applyOptions(this.typeSeries || !r ? {
			priceLineVisible: !1,
			lastValueVisible: !1
		} : i), this.typeSeries?.applyOptions({
			...i,
			...Ln(e, t),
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
		this.typeSeries && Mn(this.typeSeries, t, this.colors(), e), this.repaintVolume(), this.applyLook();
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
		if (xn(t)) return null;
		let n = An(this.chart, t, this.colors(), e);
		return n.applyOptions({ priceFormat: this.priceFormat() }), n.setData(Cn(t, e, this.colors())), n;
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
}, or = {
	volume: !0,
	wheelZoom: !0,
	highLow: !0,
	barCountdown: !0,
	roundPrices: !0,
	watermark: null,
	priceAlerts: !1
}, sr = {
	mouseWheel: !1,
	pinch: !0,
	axisPressedMouseMove: !0,
	axisDoubleClickReset: !0
}, cr = .8, lr = (e) => ({
	from: e.from - .5,
	to: e.to + .5
}), ur = (e) => ({
	from: e.from + .5,
	to: e.to - .5
});
function dr(e, { clientX: t, clientY: n }) {
	let r = e.panes().findIndex((e) => {
		let t = e.getHTMLElement()?.getBoundingClientRect();
		return t !== void 0 && n >= t.top && n < t.bottom;
	});
	if (r < 0) return null;
	let i = e.priceScale("right", r);
	return t < e.chartElement().getBoundingClientRect().right - i.width() ? null : i;
}
function fr(e, t, n) {
	let r = dr(e, n);
	if (!r) return !1;
	let i = Math.max(-100, Math.min(100, n.deltaY));
	return i !== 0 && t.zoom(r, Math.exp(i * Tt)), !0;
}
function pr(e, t) {
	let n = e.chartElement(), r = e.timeScale(), i = new ht();
	e.applyOptions({
		handleScale: sr,
		timeScale: { fixRightEdge: !1 }
	});
	let a = () => Ft(t.lastIndex(), t.rightOffset()), o = null, s = () => o ?? r.getVisibleLogicalRange(), c = (e) => {
		let t = ur(e);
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
		return zt(i, t - n.getBoundingClientRect().left - o, a);
	}, u = (e, t) => {
		let n = Nt(e.deltaY, e.deltaMode) * cr / r.options().barSpacing;
		c(Rt({
			from: t.from + n,
			to: t.to + n
		}, a()));
	}, d = (e) => {
		let n = Pt(e);
		if (n === "pan" && e.deltaX !== 0) return !1;
		let r = s(), i = t.lastIndex();
		if (r === null || i < 0 || e.deltaY === 0) return !1;
		let o = lr(r);
		if (n === "pan") return u(e, o), !0;
		let d = n === "zoom-cursor" ? l(e.clientX, o) ?? i : i, f = Nt(e.deltaY, e.deltaMode);
		return c(Lt(o, d, f, {
			min: -.5,
			maxRight: a()
		})), !0;
	}, f = (t) => !fr(e, i, t) && !d(t) ? !1 : (t.preventDefault(), t.stopPropagation(), !0), p = (e) => {
		if (e === null || o !== null || t.lastIndex() < 0) return;
		let n = lr(e), r = Rt(n, a());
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
var mr = 30, hr = 3, gr = 56, _r = "trade-chart", vr = class {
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
	priceLines = [];
	watermark;
	wheel = null;
	autoScale = !0;
	latestVisible = null;
	pointerHandlers = Zn();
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
			...ue,
			...t.display
		}, this.texts = tr(de, t.texts), this.timeZone = t.timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone, this.timeframeSeconds = t.timeframeSeconds, this.precision = t.precision, this.chartType = t.chartType ?? "candles", this.features = {
			...or,
			...t.features
		}, this.chart = er(e, this.display.marginRight), this.layer = new ar(this.chart, () => this.priceLook(), (e) => this.seriesHandlers.emit(e)), this.core = new Vn(this.layer.candleSeries), this.markers = d(this.layer.candleSeries, [], { autoScale: !1 }), this.watermark = this.createWatermark(), [this.extensions, this.alerts] = this.createWiring(), this.setUp();
	}
	setCandles(e) {
		let t = this.candles, n = yn(t, e);
		this.candles = e, this.core.setCandles(e), n !== "tick" && this.setClock(), n === "tick" || n === "append" ? this.layer.updateTail() : this.replaceData(t.length, n), this.candleHandlers.emit(e, n), this.reportLatestVisible(this.chart.timeScale().getVisibleLogicalRange()), this.emitLatest();
	}
	setPalette(e) {
		JSON.stringify(e) !== JSON.stringify(this.palette) && (this.palette = e, this.applyPalette(), this.alerts.refresh());
	}
	setDisplay(e) {
		this.display = {
			...this.display,
			...e
		}, "offSessionBars" in e && this.setClock(), this.applyDisplay(), this.alerts.refresh(), ("upColor" in e || "downColor" in e) && this.applyPalette();
	}
	setTexts(e) {
		this.texts = tr(this.texts, e), this.applyTexts();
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
		}, this.layer.sync(), this.syncWheel(), this.applyExtras(), this.renderWatermark(), this.alerts.sync(this.features.priceAlerts);
	}
	setMarkers(e) {
		this.markers.setMarkers(Hn(e));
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
	setAlerts(e) {
		this.alerts.setAlerts(e);
	}
	setSelectedAlert(e) {
		this.alerts.setSelected(e);
	}
	alertIdAt(e) {
		return this.alerts.alertIdAt(e);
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
		let n = Math.max(0, Qn(this.candles, e)), r = this.chart.timeScale().getVisibleLogicalRange(), i = r ? (r.to - r.from) / 2 : 50;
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
		let t = e === null ? void 0 : this.candles[Qn(this.candles, e)];
		t ? this.chart.setCrosshairPosition(t.close, C(t.time), this.layer.candleSeries) : this.chart.clearCrosshairPosition();
	}
	formatCrosshairTime(e, t = this.labelContext()) {
		return Jn(e, t);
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
		this.destroyed || (this.destroyed = !0, this.input.stop(), this.wheel?.detach(), this.wheel = null, this.alerts.sync(!1), this.layer.detach(), this.core.detach(), this.markers.detach(), this.watermark.detach(), [
			...Object.values(this.pointerHandlers),
			this.keyHandlers,
			this.wheelHandlers,
			this.candleHandlers,
			this.crosshairHandlers,
			this.seriesHandlers
		].forEach((e) => e.clear()), this.chart.remove(), this.container.classList.remove(_r));
	}
	setUp() {
		this.container.classList.add(_r), this.input = this.listen(), this.core.attach(this.chart), this.layer.sync(), this.applyPalette(), this.applyDisplay(), this.alerts.sync(this.features.priceAlerts), this.layer.rebuild(), this.applyTexts(), this.setTimeframe(this.timeframeSeconds), this.setTimeZone(this.timeZone), this.syncWheel(), this.chart.subscribeCrosshairMove(this.onCrosshairMove), this.chart.timeScale().subscribeVisibleLogicalRangeChange(this.onRange);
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
		return [e, this.createAlerts(e)];
	}
	createAlerts(e) {
		return new _n({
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
	listen() {
		return nr({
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
		let t = !this.wheel || sr;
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
		return t.setStretchFactor(e), this.chart.panes()[0]?.setStretchFactor(hr), this.core.addGrid(this.chart), {
			index: t.paneIndex(),
			remove: Xn(() => {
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
		return zn(this.display.offSessionBars, this.timeframeSeconds);
	}
	applyPalette() {
		let e = this.palette;
		this.chart.applyOptions(Kn(e)), this.core.applyPalette(e, this.layer.colors(), this.display), this.layer.repaint(), this.renderWatermark();
	}
	applyDisplay() {
		let e = this.display;
		this.chart.applyOptions(Gn(e)), this.core.applyDisplay(e, this.palette), this.applyScales(e), this.applyExtras(), this.layer.applyLook(), this.renderWatermark();
	}
	applyScales(e) {
		let t = this.chart.priceScale("right"), n = Wn[e.scaleMode];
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
				fontSize: gr
			}]
		});
	}
	syncWheel() {
		this.features.wheelZoom !== (this.wheel !== null) && (this.wheel ? (this.wheel.detach(), this.wheel = null) : this.wheel = pr(this.chart, {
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
		e && e.from < mr && this.candles.length > 0 && this.events.onNeedMore?.(), this.reportLatestVisible(e), this.core.setRange(e);
	};
	onCrosshairMove = (e) => {
		this.crosshairHandlers.emit(e), this.showFutureTime(e);
		let t = L(e.time);
		e.sourceEvent && t !== null && this.events.onCrosshairTime?.(t), t === null || !e.point ? this.emitLatest() : this.events.onCrosshair?.({
			candle: $n(this.candles, t),
			time: t
		});
	};
	showFutureTime({ point: e, logical: t }) {
		let n = this.candles.at(-1), r = Math.round(t ?? 0) - (this.candles.length - 1);
		if (!e || !n || r <= 0 || !this.display.crosshair) {
			this.core.setFuturePoint(null);
			return;
		}
		let i = j(n.time, r, this.timeframeSeconds, this.skipsWeekends());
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
function yr(e) {
	for (let [t, n] of [
		[1e9, "B"],
		[1e6, "M"],
		[1e3, "K"]
	]) if (Math.abs(e) >= t) return `${(e / t).toFixed(2)}${n}`;
	return e.toFixed(2);
}
function br(e) {
	return `${e >= 0 ? "+" : ""}${e.toFixed(2)}%`;
}
// src/react/ChartLegend.tsx
var Q = "-";
function $(e) {
	let t = e.value === void 0 ? Q : e.value.toFixed(e.digits);
	return /* @__PURE__ */ h("span", { children: [
		e.label,
		" ",
		/* @__PURE__ */ m("b", { children: t })
	] });
}
function xr({ candle: e, precision: t, texts: n, parts: r }) {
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
			r.change && /* @__PURE__ */ m("b", { children: e ? br(a) : Q }),
			r.volume && /* @__PURE__ */ h("span", { children: [
				n.volume,
				" ",
				/* @__PURE__ */ m("b", { children: e ? yr(e.volume) : Q })
			] })
		]
	});
}
var Sr = {
	ohlc: !0,
	change: !0,
	volume: !0
};
function Cr(e) {
	let t = {
		...Sr,
		...e.parts
	};
	return !e.candle || !(t.ohlc || t.change || t.volume) ? null : /* @__PURE__ */ m(xr, {
		candle: e.candle,
		precision: e.precision,
		texts: e.texts,
		parts: t
	});
}
function wr(e) {
	return e.title === void 0 && e.instrument === void 0 ? null : /* @__PURE__ */ h("div", {
		className: "legend__title",
		children: [e.title !== void 0 && /* @__PURE__ */ m("strong", { children: e.title }), e.instrument !== void 0 && /* @__PURE__ */ h("span", {
			className: "legend__instrument",
			children: ["· ", e.instrument]
		})]
	});
}
function Tr(e) {
	let { collapsed: t } = e, n = t ? e.texts.expand : e.texts.collapse;
	return /* @__PURE__ */ m("div", {
		className: "legend",
		children: /* @__PURE__ */ h("div", {
			className: "legend__head",
			children: [
				/* @__PURE__ */ m(wr, {
					title: e.title,
					instrument: e.instrument
				}),
				!t && /* @__PURE__ */ m(xr, {
					candle: e.info.candle ?? e.last,
					precision: e.precision,
					texts: e.texts,
					parts: Sr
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
var Er = {
	candle: null,
	time: null
};
function Dr(e) {
	return e === void 0 || e === "dark" ? oe.dark : e === "light" ? oe.light : e;
}
function Or(e, t) {
	let [n, r] = te(Er), [i, a] = te(null), o = ee(t);
	return o.current = t, g(() => {
		let t = e.current;
		if (!t) return;
		let n = o.current, i = new vr(t, {
			palette: Dr(n.theme),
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
	}, [e]), kr(i, t), n;
}
function kr(e, t) {
	g(() => e?.setPalette(Dr(t.theme)), [e, t.theme]), g(() => {
		t.timeZone !== void 0 && e?.setTimeZone(t.timeZone);
	}, [e, t.timeZone]), g(() => e?.setTimeframe(t.timeframe), [e, t.timeframe]), g(() => e?.setPrecision(t.precision), [e, t.precision]), g(() => {
		t.chartType !== void 0 && e?.setChartType(t.chartType);
	}, [e, t.chartType]), g(() => {
		t.display && e?.setDisplay(t.display);
	}, [e, t.display]), g(() => {
		t.texts && e?.setTexts(t.texts);
	}, [e, t.texts]), g(() => {
		t.features && e?.setFeatures(t.features);
	}, [e, t.features]), g(() => e?.setMarkers(t.markers ?? []), [e, t.markers]), g(() => e?.setPriceLines(t.priceLines ?? []), [e, t.priceLines]), g(() => e?.setAlerts(t.alerts ?? []), [e, t.alerts]), g(() => e?.setSelectedAlert(t.selectedAlertId ?? null), [e, t.selectedAlertId]), g(() => e?.setPriceVisible(t.priceVisible ?? !0), [e, t.priceVisible]), g(() => e?.setCandles(t.candles), [e, t.candles]);
}
// src/react/TradeChart.tsx
function Ar(e) {
	let t = ee(null), [n, r] = te(!1), i = Or(t, e), { candles: a, legend: o } = e, s = a.at(-1) ?? null;
	return /* @__PURE__ */ h("div", {
		className: ["trade-chart-host", e.className].filter(Boolean).join(" "),
		children: [/* @__PURE__ */ m("div", {
			ref: t,
			className: "trade-chart-host__canvas"
		}), o !== !1 && /* @__PURE__ */ m(Tr, {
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
// src/alerts/plugin/colors.ts
var jr = {
	main: "#636976",
	hover: "#7d8390",
	onMain: "#ffffff",
	labelBackground: "#1c1f24",
	labelText: "#eceef2",
	removeHover: "#2e3239",
	divider: "#2e3239",
	marker: "#636976",
	button: "#636976",
	buttonHover: "#7d8390"
}, Mr = "0.0.6";
export { it as BarCountdownPrimitive, oe as CHART_PALETTES, _t as CHART_TYPES, gt as CHART_TYPE_GROUPS, Tr as ChartLegend, jr as DARK_ALERT_COLORS, ue as DEFAULT_DISPLAY, or as DEFAULT_FEATURES, de as DEFAULT_TEXTS, He as FIGURE_SPACE, Ot as FUTURE_SHARE, at as FutureTimeLabel, le as HIGH_LOW_RANGES, ct as HighLowLines, dn as LIGHT_ALERT_COLORS, Cr as LegendValues, Et as MAX_WHEEL_STEP, Dt as MIN_VISIBLE_BARS, ht as PriceZoom, dt as RoundPricesPrimitive, Yt as SessionBreaksPrimitive, Ve as TimeLabels, Ar as TradeChart, vr as TradeChartCore, mn as UserPriceAlerts, Mr as VERSION, Tt as WHEEL_ZOOM, wt as WHEEL_ZOOM_RATE, Gt as WeekendsPrimitive, Ye as averageClose, we as barEnd, Ce as barStart, Se as barsAfter, ot as barsInRange, Ze as candleUpdateKind, yn as candlesKind, Rt as clampRight, Ke as closedBarsOf, _ as colorWithOpacity, ce as contrastText, Ct as createCrosshairBus, zt as cursorLogical, Xe as extrapolateTime, nt as formatCountdown, S as formatDateTime, Ft as futureLimit, qt as hasSessionBreaks, yt as heikinAshi, k as hidesWeekends, st as highLow, vt as isChartType, V as isWeekend, rt as labelTextColor, me as localDayStart, xt as logicalToX, ie as mix, Je as nextHeikinAshi, F as padPrice, ut as roundPrices, qe as sameClosedBars, Ue as scaleFormat, Jt as sessionBreakIndexes, Le as ticksKey, j as timeAfter, Ie as timeTicks, L as timeToSeconds, I as toLineWidth, C as toTime, Or as useTradeChart, Pt as wheelIntent, Nt as wheelPixels, Ut as withoutWeekends, St as xToLogical, x as zoneOffsetSeconds, Ge as zoomPriceRange, Lt as zoomSpan };
