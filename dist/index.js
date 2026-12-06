"use client";
import { AreaSeries as e, BarSeries as t, BaselineSeries as n, CandlestickSeries as r, CrosshairMode as i, HistogramSeries as a, LineSeries as o, LineStyle as s, LineType as c, PriceScaleMode as l, createChart as u, createSeriesMarkers as d, createTextWatermark as f } from "lightweight-charts";
import { useEffect as p, useRef as m, useState as h } from "react";
import { jsx as g, jsxs as _ } from "react/jsx-runtime";
// src/palette.ts
var v = (e) => [
	1,
	3,
	5
].map((t) => Number.parseInt(e.slice(t, t + 2), 16)), ee = (e) => `#${e.map((e) => Math.round(e).toString(16).padStart(2, "0")).join("")}`;
function te(e, t) {
	let n = t > 0 ? 255 : 0, r = Math.abs(t);
	return ee(v(e).map((e) => e + (n - e) * r));
}
function ne(e, t) {
	let [n, r, i] = v(e);
	return `rgba(${n}, ${r}, ${i}, ${Math.max(0, Math.min(100, t)) / 100})`;
}
function y(e, t) {
	let n = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(e);
	if (!n) return ne(e, t);
	let [, r, i, a, o = "1"] = n, s = Number(o) * Math.max(0, Math.min(100, t)) / 100;
	return `rgba(${r}, ${i}, ${a}, ${Number(s.toFixed(3))})`;
}
var re = {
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
function ie(e) {
	let [t = 0, n = 0, r = 0] = v(e).map((e) => {
		let t = e / 255;
		return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
	});
	return .2126 * t + .7152 * n + .0722 * r;
}
function ae(e) {
	if (!/^#[0-9a-f]{6}$/i.test(e)) return "#ffffff";
	let t = ie(e), n = 1.05 / (t + .05);
	return (t + .05) / .05 > n ? "#000000" : "#ffffff";
}
// src/types.ts
var oe = {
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
	upColor: null,
	downColor: null,
	borders: !0,
	wicks: !0,
	hollow: !1,
	lastPriceLine: !0,
	lastPriceLabel: !0,
	barCountdown: !0,
	highLow: !0,
	highLowColor: null
}, se = {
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
		change: "Chg"
	}
}, b = 86400, x = (e) => String(e).padStart(2, "0"), ce = /* @__PURE__ */ new Map();
function S(e, t) {
	let n = ce.get(t);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: t,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric"
	}), ce.set(t, n));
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
	let { year: n, month: r, day: i, hour: a, minute: o } = S(e, t);
	return Date.UTC(n, r - 1, i, a, o) / 1e3;
}
function w(e, t) {
	let n = Math.floor(e / 60) * 60;
	return C(n, t) - n;
}
function le(e, t) {
	let n = C(e, t), r = Math.floor(n / b) * b;
	return r - w(r - w(e, t), t);
}
function ue(e) {
	let t = /* @__PURE__ */ new Map(), n = (t) => C(t, e) - t;
	return (r) => {
		let i = Math.floor(r / b) * b, a = t.get(i);
		if (a === void 0) {
			let e = n(i);
			a = e === n(i + b) ? e : null, t.set(i, a);
		}
		return a === null ? C(r, e) : r + a;
	};
}
function de(e, t) {
	let { year: n, month: r, day: i } = S(e, t);
	return `${n}-${x(r)}-${x(i)}`;
}
function T(e, t) {
	let { hour: n, minute: r } = S(e, t);
	return `${de(e, t)} ${x(n)}:${x(r)}`;
}
// src/render/dash.ts
function fe(e, t) {
	return e === "dashed" ? [t * 4, t * 3] : e === "dotted" ? [.01, t * 2.5] : [];
}
// src/time/time.ts
var E = (e) => e, pe = 2629746, D = 86400, me = 7 * D, he = 4 * D, O = 5 * D;
function k(e) {
	let t = e - he, n = Math.floor(t / me);
	return n * O + Math.min(t - n * me, O);
}
var A = (e) => e >= 2629746 && e % 2629746 == 0, ge = (e) => e <= D;
function _e(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return t.getUTCFullYear() * 12 - 23640 + t.getUTCMonth();
}
function j(e) {
	return Date.UTC(1970, e, 1) / 1e3;
}
function ve(e) {
	let t = _e(e), n = j(t);
	return t + (e - n) / (j(t + 1) - n);
}
function ye(e, t, n, r) {
	if (A(n)) {
		let r = ve(e) + t * n / pe, i = Math.floor(r), a = j(i);
		return a + (r - i) * (j(i + 1) - a);
	}
	if (!r) return e + t * n;
	let i = k(e) + t * n, a = Math.floor(i / O);
	return he + a * me + (i - a * O);
}
function be(e, t, n, r) {
	return A(n) ? (ve(t) - ve(e)) * pe / n : (r ? k(t) - k(e) : t - e) / n;
}
function xe(e, t) {
	return A(t) ? j(_e(e) + t / pe) : e + t;
}
// src/time/timeTicks.ts
var Se = 60, Ce = 3600, M = 24 * Ce, N = 30 * M, we = 12 * N, Te = 12, Ee = [
	...[
		1,
		2,
		5,
		10,
		15,
		30
	].map((e) => e * Se),
	...[
		1,
		2,
		3,
		4,
		6,
		12
	].map((e) => e * Ce),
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
	].map((e) => e * we)
], P = {
	time: 0,
	day: 1,
	month: 2,
	year: 3
};
function De(e) {
	let t = (t) => Math.abs(Math.log(t / e));
	return Ee.reduce((e, n) => t(n) < t(e) ? n : e);
}
function Oe(e, t, n) {
	let r = [];
	for (let i = Math.ceil(e / n) * n; i <= t; i += n) r.push(i);
	return r;
}
function ke(e, t, n, r) {
	let i = new Date(Date.UTC(n, t + 1, 0)).getUTCDate(), a = [];
	for (let t = 0; t < i - r / 2; t += r) a.push(e + t * M);
	return a;
}
function Ae(e, t, n) {
	if (n < M) return Oe(e, t, n);
	let r = [], i = /* @__PURE__ */ new Date(e * 1e3), a = i.getUTCFullYear();
	for (let e = i.getUTCMonth();; e += 1) {
		let i = Date.UTC(a, e, 1) / 1e3;
		if (i > t) return r;
		n < N ? r.push(...ke(i, e, a, n / M)) : (a * 12 + e) % (n / N) === 0 && r.push(i);
	}
}
function je(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return e % M === 0 ? t.getUTCDate() === 1 ? t.getUTCMonth() === 0 ? P.year : P.month : P.day : P.time;
}
function Me({ times: e, barSeconds: t, skipWeekends: n }, r) {
	let i = e.length - 1, a = e[i] ?? 0;
	if (r > a) return i + Math.ceil(be(a, r, t, n));
	let o = 0, s = i;
	for (; o < s;) {
		let t = Math.floor((o + s) / 2);
		(e[t] ?? 0) < r ? o = t + 1 : s = t;
	}
	return o;
}
function Ne(e) {
	let { times: t, barSeconds: n, skipWeekends: r, months: i, timeZone: a } = e, o = t.length - 1, s = t[o], c = Math.max(0, Math.ceil(e.from)), l = Math.floor(e.to);
	if (s === void 0 || l < c) return [];
	let u = (e) => t[e] ?? ye(s, e - o, n, r), d = (e.to - e.from) * n * (r ? 1.4 : 1), f = De(Math.max(n, d / Math.max(1, Math.min(Te, e.fits)))), p = C(u(c), a), m = C(u(l), a), h = p - u(c), g = /* @__PURE__ */ new Map();
	return Ae(p, m, f).forEach((t) => {
		if (t < p || t > m) return;
		let n = t - h, r = Me(e, t - (C(n, a) - n)), o = je(t), s = g.get(r);
		if (r > l || s && s.rank >= o) return;
		let c = T(u(r), a), d = /* @__PURE__ */ new Date(t * 1e3), f = [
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
var Pe = (e) => [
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
].join(), Fe = 60, Ie = 8, Le = 6, Re = class {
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
			fits: Math.floor(e / Fe)
		}, i = Pe(r);
		i !== this.key && (this.key = i, this.ticks = Ne(r));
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
			l < 0 || u > t || c.some((e) => l < e.right + Ie && u > e.left - Ie) || (c.push({
				left: l,
				right: u
			}), e.fillText(a.text, n, Le + r / 4 + r / 2));
		});
	}
	drawGrid(e, t, n) {
		let { grid: r, gridColor: i } = this.state;
		r.visible && (e.strokeStyle = i, e.lineWidth = 1, e.setLineDash(fe(r.dash, 1)), e.beginPath(), this.visible(t).forEach(({ x: t }) => {
			e.moveTo(Math.round(t) + .5, 0), e.lineTo(Math.round(t) + .5, n);
		}), e.stroke(), e.setLineDash([]));
	}
}, ze = " ", Be = (e, t) => ` ${e.toFixed(t)} `;
function F(e) {
	return {
		type: "custom",
		minMove: 10 ** -e,
		formatter: (t) => Be(t, e)
	};
}
var Ve = 1e4;
function I({ from: e, to: t }, n, r) {
	if (!r) {
		let r = (e + t) / 2, i = (t - e) / 2 * n;
		return {
			from: r - i,
			to: r + i
		};
	}
	let i = Math.max(e, t / Ve), a = Math.sqrt(i * t), o = Math.min(Math.sqrt(t / i) ** n, Math.sqrt(Ve));
	return {
		from: a / o,
		to: a * o
	};
}
function L(e) {
	return e <= 1 ? 1 : e === 2 ? 2 : e === 3 ? 3 : 4;
}
var R = (e) => ({
	length: e.length,
	first: e.length > 1 ? e[0] : void 0,
	last: e.at(-2)
}), He = (e, t) => e.length === t.length && e.first === t.first && e.last === t.last;
function Ue(e, t) {
	let n = (t.open + t.high + t.low + t.close) / 4, r = e ? (e.open + e.close) / 2 : (t.open + t.close) / 2;
	return {
		...t,
		open: r,
		close: n,
		high: Math.max(t.high, r, n),
		low: Math.min(t.low, r, n)
	};
}
var z = (e) => typeof e == "number" ? e : null;
function We(e) {
	return e.length === 0 ? 0 : e.reduce((e, t) => e + t.close, 0) / e.length;
}
function Ge(e, t, n, r = !1) {
	let i = e.at(-1), a = e[0];
	return t === void 0 || !i || !a ? null : t < 0 ? a.time : ye(i.time, Math.round(t - (e.length - 1)), n, r);
}
function Ke(e, t) {
	let n = e[0];
	return {
		tail: n !== void 0 && t[0]?.time === n.time && (t.length === e.length || t.length === e.length + 1),
		prepend: e.length > 0 && t.length > e.length && t.at(-1)?.time === e.at(-1)?.time
	};
}
// src/primitives/barCountdown.ts
var qe = 60, B = 3600, V = 24 * B, Je = 5, Ye = (e) => e.replace(/\d/g, "0"), H = (e) => String(e).padStart(2, "0");
function U(e) {
	let t = Math.max(0, Math.floor(e));
	if (t >= V) return `${Math.floor(t / V)}d ${H(Math.floor(t % V / B))}h`;
	let n = Math.floor(t / B), r = `${H(Math.floor(t % B / qe))}:${H(t % qe)}`;
	return n > 0 ? `${H(n)}:${r}` : r;
}
function W(e) {
	let t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(e), n = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(e), [r, i, a] = t ? t.slice(1, 4).map((e) => Number.parseInt(e, 16)) : n?.slice(1, 4).map(Number) ?? [
		0,
		0,
		0
	];
	return .199 * (r ?? 0) + .687 * (i ?? 0) + .114 * (a ?? 0) > 160 ? "#000000" : "#ffffff";
}
var Xe = class {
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
			return e === null ? "" : " " + Ye(U(e));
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
		let r = xe(t.time, n) - Date.now() / 1e3;
		return r < -60 ? null : r;
	}
	draw(e) {
		let { last: t } = this.state, n = this.params, r = this.secondsLeft();
		if (!t || !n || r === null) return;
		let { series: i, chart: a } = n, o = i.priceToCoordinate(t.close);
		if (o === null) return;
		let s = this.state.fixed || (t.close >= t.open ? this.state.up : this.state.down), { fontSize: c, fontFamily: l } = a.options().layout, u = c / 12 * 5, d = c + 2 * (c / 12 * 2.5), f = i.priceFormatter().format(t.close), p = U(r);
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
		let { y: i, text: a, padding: o, labelHeight: s } = r, c = Math.ceil(e.measureText(r.priceText.replace(/[2-9]/g, "0")).width), l = Math.ceil(e.measureText(Ye(a)).width), u = e.measureText(" ").width, d = (e) => Math.round((1 + o * 2 + e + Je) * t), f = d(c), p = Math.max(1, Math.floor(n)), m = Math.round(s * n);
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
		e.font = `${l * n}px ${u}`, e.fillStyle = W(c), e.globalAlpha = .75, e.textAlign = "left", e.textBaseline = "middle";
		let d = e.measureText(o), f = ((d.actualBoundingBoxAscent || 0) - (d.actualBoundingBoxDescent || 0)) / 2;
		e.fillText(o, (Je + s + i) * t, a + r / 2 + f);
	}
}, Ze = class {
	params = null;
	point = null;
	background = "#4c525e";
	views = [{
		coordinate: () => this.coordinate() ?? 0,
		text: () => this.point?.text ?? "",
		textColor: () => W(this.background),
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
function Qe(e, t) {
	if (!t) return e;
	let n = Math.max(0, Math.floor(t.from)), r = Math.min(e.length - 1, Math.ceil(t.to));
	return r < n ? [] : e.slice(n, r + 1);
}
function $e(e) {
	if (e.length === 0) return null;
	let t = -1e400, n = 1e400;
	for (let r of e) t = Math.max(t, r.high), n = Math.min(n, r.low);
	return {
		high: t,
		low: n
	};
}
var et = class {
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
				e.fillStyle = this.color, e.beginPath(), e.roundRect(c, i - o / 2, s, o, 2), e.fill(), e.fillStyle = ae(this.color), e.fillText(r, c + a, i);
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
		let e = $e(this.mode === "visible" ? Qe(this.candles, this.range) : this.candles);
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
}, tt = 5;
function nt(e) {
	let t = [...e].sort((e, t) => e - t), n = t.slice(1).map((e, n) => e - (t[n] ?? e)).filter((e) => e > 0);
	if (n.length === 0) return [];
	let r = Math.min(...n), i = 10 ** (Math.floor(Math.log10(r) + 1e-6) + 1);
	return e.filter((e) => Math.abs(e / i - Math.round(e / i)) < 1e-6);
}
var rt = class {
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
			...F(e),
			tickmarksFormatter: (t) => {
				this.prices = this.showsPrices() ? nt(t) : [];
				let n = new Set(this.prices);
				return t.map((t) => n.has(t) ? "" : Be(t, e));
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
		let o = Math.round(tt + n / 12 * tt);
		this.prices.forEach((n) => {
			let r = t.series.priceToCoordinate(n);
			if (r === null) return;
			let i = n.toFixed(this.precision), s = e.measureText(i), c = (s.actualBoundingBoxAscent - s.actualBoundingBoxDescent) / 2;
			e.fillText(i, o + a, r + c);
		});
	}
}, it = 20, at = ({ from: e, to: t }, n) => {
	let r = (e) => Math.log10(e + 10 ** -n) + n;
	return {
		from: r(e),
		to: r(t)
	};
};
function ot(e, t) {
	e.setVisibleRange(at(t, it));
	let n = e.getVisibleRange();
	if (!n) return;
	let r = Math.round(Math.log10(n.to / t.to));
	e.setVisibleRange(at(t, it - r));
}
var st = class {
	last = null;
	zoom(e, t) {
		let { mode: n } = e.options(), r = e.getVisibleRange();
		if (!r || (n === l.Normal && e.setVisibleRange(I(r, t, !1)), n !== l.Logarithmic)) return;
		let i = I(this.last?.reported.from === r.from && this.last.reported.to === r.to && this.last ? this.last.exact : r, t, !0);
		ot(e, i);
		let a = e.getVisibleRange();
		this.last = a && {
			exact: i,
			reported: a
		};
	}
}, ct = [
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
], lt = ct.flat(), ut = (e) => lt.some((t) => t === e);
function dt(e) {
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
var G = (e) => e;
function ft(e, t) {
	let n = e.logicalToCoordinate(G(t)), r = e.logicalToCoordinate(G(t + 1));
	return n === null || r === null ? null : r - n;
}
function pt(e, t) {
	let n = Math.floor(t), r = e.logicalToCoordinate(G(n)), i = ft(e, n);
	return r === null || i === null ? null : r + (t - n) * i;
}
function mt(e, t) {
	let n = e.coordinateToLogical(t);
	if (n === null) return null;
	let r = e.logicalToCoordinate(G(n)), i = ft(e, n);
	return r === null || !i ? null : n + (t - r) / i;
}
// src/math/crosshairBus.ts
function ht() {
	let e = /* @__PURE__ */ new Set();
	return {
		publish: (t, n) => e.forEach((e) => e(t, n)),
		subscribe(t) {
			return e.add(t), () => e.delete(t);
		}
	};
}
// src/wheelZoom.ts
var gt = .002, _t = .0015, vt = 100, yt = 5, bt = .9, xt = 33, St = 400, Ct = 30, wt = .01;
function Tt(e, t) {
	return t === 1 ? e * xt : t === 2 ? e * St : e;
}
function Et(e) {
	return e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? "pan" : e.metaKey || e.ctrlKey ? "zoom-cursor" : "zoom-last";
}
function Dt(e, t) {
	return (n) => e + Math.max(t, bt * n) + .5;
}
function Ot(e, t, n) {
	let r = e, i = t;
	for (let e = 0; e < Ct; e += 1) {
		let e = (r + i) / 2;
		n(e) ? r = e : i = e;
	}
	return r;
}
function kt(e, t, n, r, i = 5) {
	let a = e.to - e.from;
	if (!(a > 0) || !Number.isFinite(t)) return e;
	let o = Math.min(e.to, Math.max(e.from, t)), s = (o - e.from) / a, c = a * Math.exp(n * gt);
	c = Math.max(c, Math.min(a, i));
	let l = Math.min(r.min, e.from);
	s > 0 && (c = Math.min(c, (o - l) / s));
	let u = (t) => o + (1 - s) * t <= Math.max(r.maxRight(t), e.to) + wt;
	c > a && !u(c) && (c = Ot(a, c, u));
	let d = o - s * c;
	return {
		from: d,
		to: d + c
	};
}
function At(e, t) {
	let n = t(e.to - e.from), r = e.to - n;
	return r <= wt ? e : {
		from: e.from - r,
		to: n
	};
}
function jt(e, t, n) {
	return e.to - (n - 1 - t) * (e.to - e.from) / n;
}
// src/time/weekends.ts
var Mt = 86400, Nt = 4;
function Pt(e) {
	let t = (Math.floor(e / Mt) + Nt) % 7;
	return t === 0 || t === 6;
}
function Ft(e, t, n) {
	if (!ge(t)) return [];
	let r = t < Mt ? ue(n) : (e) => e, i = [];
	return e.forEach((e, t) => {
		if (!Pt(r(e))) return;
		let n = i.at(-1);
		n && n[1] === t - 1 ? n[1] = t : i.push([t, t]);
	}), i;
}
function It(e, t, n) {
	let r = e[t], i = e[n];
	return r === void 0 || i === void 0 ? [] : [{
		before: e[t - 1],
		first: r,
		last: i,
		after: e[n + 1]
	}];
}
var Lt = class {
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
		let r = Ft(e, t, n);
		this.spans = r.flatMap(([t, n]) => It(e, t, n)), this.params?.requestUpdate();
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
}, Rt = 86400;
function zt(e) {
	return e < Rt;
}
function Bt(e, t, n, r = !1) {
	if (!zt(t)) return [];
	let i = ue(n), a = e.map(i), o = (e) => Math.floor(e / Rt);
	return a.flatMap((e, t) => {
		let n = a[t - 1];
		return n !== void 0 && o(n) !== o(e) && !(r && Pt(e)) ? [t] : [];
	});
}
var Vt = class {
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
		this.pairs = Bt(e, t, n, r).flatMap((t) => {
			let n = e[t - 1], r = e[t];
			return n === void 0 || r === void 0 ? [] : [[n, r]];
		}), this.params?.requestUpdate();
	}
	paneViews() {
		return this.visible ? [this.paneView] : [];
	}
	draw(e, t) {
		let n = this.params?.chart.timeScale();
		n && (e.strokeStyle = this.color, e.lineWidth = this.width, e.setLineDash(fe(this.dash, this.width)), e.lineCap = "round", this.pairs.forEach(([r, i]) => {
			let a = n.timeToCoordinate(E(r)), o = n.timeToCoordinate(E(i));
			if (a === null || o === null) return;
			let s = (a + o) / 2;
			e.beginPath(), e.moveTo(Math.round(s) + .5, 0), e.lineTo(Math.round(s) + .5, t), e.stroke();
		}));
	}
};
// src/core/candleUpdates.ts
function Ht(e, t) {
	let { tail: n, prepend: r } = Ke(e, t);
	return n ? t.length === e.length ? "tick" : "append" : r ? "prepend" : "reset";
}
// src/core/priceSeries.ts
var K = {
	solid: s.Solid,
	dashed: s.Dashed,
	dotted: s.Dotted
}, Ut = /* @__PURE__ */ new Set([
	"line",
	"step",
	"lineMarkers",
	"area",
	"baseline"
]), Wt = (e) => e === "candles" || e === "hollow" || e === "footprint", q = (e) => ({
	time: E(e.time),
	open: e.open,
	high: e.high,
	low: e.low,
	close: e.close
}), J = (e, t) => ({
	time: E(e.time),
	value: e.volume,
	color: e.close >= e.open ? t.volumeUp : t.volumeDown
});
function Gt(e, t, n) {
	let r = {
		time: E(e.time),
		value: e.close
	};
	if (t !== "columns") return r;
	let i = e.close >= e.open ? n.up : n.down;
	return {
		...r,
		color: y(i, 60)
	};
}
function Kt(e, t, n) {
	return e === "heikinAshi" ? dt(t).map(q) : e === "bars" ? t.map(q) : t.map((t) => Gt(t, e, n));
}
var qt = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t,
	borderUpColor: e,
	borderDownColor: t,
	wickUpColor: e,
	wickDownColor: t
}), Jt = ({ up: e, down: t }) => ({
	topLineColor: e,
	topFillColor1: y(e, 28),
	topFillColor2: y(e, 4),
	bottomLineColor: t,
	bottomFillColor1: y(t, 4),
	bottomFillColor2: y(t, 28)
}), Yt = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t
}), Xt = ({ line: e }) => ({
	lineColor: e,
	topColor: y(e, 28),
	bottomColor: y(e, 2)
}), Zt = ({ line: e }) => ({ color: e });
function Y(e, t) {
	return (n, r) => n.addSeries(o, {
		...Zt(r),
		lineType: e,
		pointMarkersVisible: t
	}, 0);
}
var Qt = {
	bars: (e, n) => e.addSeries(t, {
		...Yt(n),
		thinBars: !1
	}, 0),
	heikinAshi: (e, t) => e.addSeries(r, qt(t), 0),
	area: (t, n) => t.addSeries(e, Xt(n), 0),
	baseline: (e, t, r) => e.addSeries(n, {
		baseValue: {
			type: "price",
			price: We(r)
		},
		...Jt(t)
	}, 0),
	columns: (e) => e.addSeries(a, {}, 0),
	line: Y(c.Simple, !1),
	lineMarkers: Y(c.Simple, !0),
	step: Y(c.WithSteps, !1)
};
function $t(e, t, n, r) {
	return (Qt[t] ?? Y(c.Simple, !1))(e, n, r);
}
var en = {
	bars: Yt,
	heikinAshi: qt,
	area: Xt,
	baseline: Jt,
	columns: () => ({})
};
function tn(e, t, n, r) {
	let i = (en[t] ?? Zt)(n);
	e.applyOptions(i), t === "columns" && e.setData(Kt(t, r, n));
}
var nn = class {
	bars = R([]);
	previous;
	next(e, t) {
		let n = R(e);
		return He(n, this.bars) || (this.bars = n, this.previous = dt(e.slice(0, -1)).at(-1)), Ue(this.previous, t);
	}
};
function rn(e, t, n, r, i) {
	let a = n.at(-1);
	a && (t === "heikinAshi" ? e.update(q(i.next(n, a))) : t === "bars" ? e.update(q(a)) : e.update(Gt(a, t, r)));
}
function an(e, t, n) {
	let r = !Wt(e), i = e === "hollow" || t.hollow, a = (e) => r ? "transparent" : e;
	return {
		upColor: i ? "transparent" : a(n.up),
		downColor: t.hollow ? "transparent" : a(n.down),
		borderUpColor: a(n.up),
		borderDownColor: a(n.down),
		wickUpColor: a(n.up),
		wickDownColor: a(n.down),
		borderVisible: i || t.borders,
		wickVisible: t.wicks
	};
}
function on(e, t) {
	return {
		priceLineVisible: e.lastPriceLine,
		priceLineWidth: L(1),
		priceLineStyle: s.Dashed,
		lastValueVisible: e.lastPriceLabel,
		priceLineColor: t
	};
}
var sn = (e) => Ut.has(e) ? {
	lineWidth: L(2),
	lineStyle: s.Solid
} : {}, cn = class {
	series;
	weekends = new Lt();
	sessionBreaks = new Vt();
	timeLabels = new Re();
	futureTime = new Ze();
	highLow;
	countdown = new Xe();
	constructor(e) {
		this.series = e, this.highLow = new et(e);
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
	setClock({ candles: e, timeframeSeconds: t, timeZone: n }) {
		let r = e.map((e) => e.time);
		this.timeLabels.update({
			times: r,
			barSeconds: t,
			timeZone: n
		}), this.countdown.update({ barSeconds: t }), this.sessionBreaks.setBreaks(r, t, n, !1), this.weekends.setTimes(r, t, n);
	}
	setRange(e) {
		this.highLow.setRange(e);
	}
	setFuturePoint(e) {
		this.futureTime.setPoint(e);
	}
	applyPalette(e, t, n) {
		this.sessionBreaks.update({ color: e.sessionBreak }), this.futureTime.setBackground(e.crosshairLabel), this.timeLabels.update({ gridColor: e.grid }), this.weekends.update({ color: e.weekend }), this.highLow.setColor(n.highLowColor ?? e.highLow), this.countdown.update({
			up: t.up,
			down: t.down,
			fixed: e.lastPriceLine
		});
	}
	applyDisplay(e, t) {
		this.highLow.setMode(e.highLowRange), this.highLow.setLine(L(e.highLowWidth), K[e.highLowDash]), this.highLow.setColor(e.highLowColor ?? t.highLow), this.weekends.update({ visible: e.weekends }), this.timeLabels.update({ grid: {
			visible: e.gridVertical,
			dash: e.gridDash
		} }), this.sessionBreaks.update({
			visible: e.sessionBreaks,
			dash: e.sessionBreakDash,
			width: e.sessionBreakWidth
		});
	}
	applyExtras(e, t) {
		this.highLow.setVisible(e.highLow && t.highLow), this.countdown.update({ visible: e.barCountdown && e.lastPriceLabel && t.barCountdown });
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
}, ln = 86400, un = {
	normal: l.Normal,
	log: l.Logarithmic,
	percent: l.Percentage
}, X = 1.5;
function dn(e) {
	let t = {
		width: L(e.crosshairWidth),
		style: K[e.crosshairDash],
		visible: e.crosshair,
		labelVisible: e.crosshair
	};
	return {
		layout: { fontSize: e.fontSize },
		grid: {
			vertLines: { visible: !1 },
			horzLines: {
				visible: e.gridHorizontal,
				style: K[e.gridDash]
			}
		},
		crosshair: {
			mode: i.Normal,
			vertLine: t,
			horzLine: t
		}
	};
}
function fn(e) {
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
var pn = (e, t) => (/* @__PURE__ */ new Date(C(e, t) * 1e3)).getUTCDay();
function mn(e, t) {
	let { weekdays: n, timeZone: r, timeframeSeconds: i } = t;
	return `${n[pn(e, r)] ?? ""} ${(i < ln ? T : de)(e, r)}`.trim();
}
// src/core/extensions.ts
var Z = class {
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
}, hn = class {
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
function gn(e) {
	let t = !1;
	return () => {
		t || (t = !0, e());
	};
}
// src/core/coreChart.ts
var _n = () => ({
	down: new Z(),
	move: new Z(),
	up: new Z(),
	click: new Z(),
	dblclick: new Z()
});
function vn(e, t) {
	let n = 0, r = e.length - 1, i = -1;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2);
		(e[a]?.time ?? 0) <= t ? (i = a, n = a + 1) : r = a - 1;
	}
	return i;
}
function yn(e, t) {
	let n = e[vn(e, t)];
	return n?.time === t ? n : null;
}
function bn(e, t) {
	return u(e, {
		autoSize: !0,
		crosshair: { mode: i.Normal },
		timeScale: {
			tickMarkFormatter: () => "",
			barSpacing: X,
			rightOffset: t * 6 / X,
			rightBarStaysOnScroll: !0
		},
		rightPriceScale: { scaleMargins: {
			top: .08,
			bottom: .24
		} }
	});
}
function xn(e, t = {}) {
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
function Sn(e) {
	let { container: t, pointer: n } = e, r = t.ownerDocument, i = !1, a = !1, o = (t, r) => n[t].count() > 0 && n[t].handled(e.hit(r)), s = [
		Q(t, "pointerdown", (t) => {
			i = !0, o("down", t) && (a = !0, e.lockInput(!0));
		}, !0),
		Cn(r, "pointerup", (n) => {
			let r = n.target instanceof Node && t.contains(n.target);
			(i || r) && (i = !1, o("up", n), a && e.lockInput(!1), a = !1, e.pointerUp());
		}),
		Q(t, "pointermove", (e) => o("move", e)),
		Q(t, "pointerleave", () => e.pointerLeft()),
		Q(t, "click", (e) => o("click", e)),
		Q(t, "dblclick", (e) => o("dblclick", e)),
		Cn(r, "keydown", (n) => {
			(t.contains(r.activeElement) || t.matches(":hover")) && e.key.handled(n);
		}),
		Q(t, "wheel", (t) => {
			e.wheel.handled(t) || e.coreWheel(t);
		}, {
			capture: !0,
			passive: !1
		})
	];
	return () => s.forEach((e) => e());
}
function Q(e, t, n, r) {
	return e.addEventListener(t, n, r), () => e.removeEventListener(t, n, r);
}
function Cn(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
// src/core/priceLayer.ts
var wn = class {
	chart;
	look;
	onSeriesChange;
	candleSeries;
	typeSeries = null;
	volume = null;
	primitives = new hn();
	roundPrices = new rt();
	roundPricesAttached = !1;
	heikinAshiTail = new nn();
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
		this.candleSeries.setData(e.map(q)), this.typeSeries?.setData(Kt(t, e, this.colors())), this.volume?.setData(e.map((e) => J(e, n)));
	}
	updateTail() {
		let { candles: e, chartType: t, palette: n } = this.look(), r = e.at(-1);
		r && (this.candleSeries.update(q(r)), this.volume?.update(J(r, n)), this.typeSeries && rn(this.typeSeries, t, e, this.colors(), this.heikinAshiTail));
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
		let { chartType: e, display: t, palette: n } = this.look();
		this.candleSeries.applyOptions(an(e, t, this.colors()));
		let r = on(t, n.lastPriceLine);
		this.candleSeries.applyOptions(this.typeSeries ? {
			priceLineVisible: !1,
			lastValueVisible: !1
		} : r), this.typeSeries?.applyOptions({
			...r,
			...sn(e)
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
		this.typeSeries && tn(this.typeSeries, t, this.colors(), e), this.repaintVolume(), this.applyLook();
	}
	repaintVolume() {
		let { candles: e, palette: t } = this.look();
		this.volume?.setData(e.map((e) => J(e, t)));
	}
	detach() {
		this.primitives.detachAll(), this.roundPricesAttached && this.candleSeries.detachPrimitive(this.roundPrices), this.roundPricesAttached = !1;
	}
	priceFormat() {
		let { precision: e } = this.look();
		return this.roundPricesAttached ? this.roundPrices.format(e) : F(e);
	}
	createTypeSeries() {
		let { candles: e, chartType: t } = this.look();
		if (Wt(t)) return null;
		let n = $t(this.chart, t, this.colors(), e);
		return n.applyOptions({ priceFormat: this.priceFormat() }), n.setData(Kt(t, e, this.colors())), n;
	}
	syncVolume() {
		let { volume: e, candles: t, palette: n } = this.look();
		e !== (this.volume !== null) && (this.volume ? (this.chart.removeSeries(this.volume), this.volume = null) : (this.volume = this.chart.addSeries(a, {
			priceScaleId: "volume",
			priceFormat: { type: "volume" },
			lastValueVisible: !1,
			priceLineVisible: !1
		}, 0), this.applyVolumeMargins(), this.volume.setData(t.map((e) => J(e, n)))));
	}
}, Tn = {
	volume: !0,
	wheelZoom: !0,
	highLow: !0,
	barCountdown: !0,
	roundPrices: !0,
	watermark: null
}, En = {
	mouseWheel: !1,
	pinch: !0,
	axisPressedMouseMove: !0,
	axisDoubleClickReset: !0
}, Dn = .8, On = (e) => ({
	from: e.from - .5,
	to: e.to + .5
}), kn = (e) => ({
	from: e.from + .5,
	to: e.to - .5
});
function An(e, { clientX: t, clientY: n }) {
	let r = e.panes().findIndex((e) => {
		let t = e.getHTMLElement()?.getBoundingClientRect();
		return t !== void 0 && n >= t.top && n < t.bottom;
	});
	if (r < 0) return null;
	let i = e.priceScale("right", r);
	return t < e.chartElement().getBoundingClientRect().right - i.width() ? null : i;
}
function jn(e, t, n) {
	let r = An(e, n);
	if (!r) return !1;
	let i = Math.max(-100, Math.min(100, n.deltaY));
	return i !== 0 && t.zoom(r, Math.exp(i * _t)), !0;
}
function Mn(e, t) {
	let n = e.chartElement(), r = e.timeScale(), i = new st();
	e.applyOptions({
		handleScale: En,
		timeScale: { fixRightEdge: !1 }
	});
	let a = () => Dt(t.lastIndex(), t.rightOffset()), o = null, s = () => o ?? r.getVisibleLogicalRange(), c = (e) => {
		let t = kn(e);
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
		return jt(i, t - n.getBoundingClientRect().left - o, a);
	}, u = (e, t) => {
		let n = Tt(e.deltaY, e.deltaMode) * Dn / r.options().barSpacing;
		c(At({
			from: t.from + n,
			to: t.to + n
		}, a()));
	}, d = (e) => {
		let n = Et(e);
		if (n === "pan" && e.deltaX !== 0) return !1;
		let r = s(), i = t.lastIndex();
		if (r === null || i < 0 || e.deltaY === 0) return !1;
		let o = On(r);
		if (n === "pan") return u(e, o), !0;
		let d = n === "zoom-cursor" ? l(e.clientX, o) ?? i : i, f = Tt(e.deltaY, e.deltaMode);
		return c(kt(o, d, f, {
			min: -.5,
			maxRight: a()
		})), !0;
	}, f = (t) => !jn(e, i, t) && !d(t) ? !1 : (t.preventDefault(), t.stopPropagation(), !0), p = (e) => {
		if (e === null || o !== null || t.lastIndex() < 0) return;
		let n = On(e), r = At(n, a());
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
var Nn = 30, Pn = 3, Fn = 56, In = "trade-chart", Ln = class {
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
	pointerHandlers = _n();
	keyHandlers = new Z();
	wheelHandlers = new Z();
	candleHandlers = new Z();
	crosshairHandlers = new Z();
	seriesHandlers = new Z();
	stopListening = () => void 0;
	destroyed = !1;
	constructor(e, t, n = {}) {
		this.container = e, this.events = n, this.palette = t.palette, this.display = {
			...oe,
			...t.display
		}, this.texts = xn(se, t.texts), this.timeZone = t.timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone, this.timeframeSeconds = t.timeframeSeconds, this.precision = t.precision, this.chartType = t.chartType ?? "candles", this.features = {
			...Tn,
			...t.features
		}, this.chart = bn(e, this.display.marginRight), this.layer = new wn(this.chart, () => this.priceLook(), (e) => this.seriesHandlers.emit(e)), this.core = new cn(this.layer.candleSeries), this.markers = d(this.layer.candleSeries, [], { autoScale: !1 }), this.watermark = this.createWatermark(), this.extensions = this.createExtensions(), this.setUp();
	}
	setCandles(e) {
		let t = this.candles, n = Ht(t, e);
		this.candles = e, this.core.setCandles(e), n !== "tick" && this.setClock(), n === "tick" || n === "append" ? this.layer.updateTail() : this.replaceData(t.length, n), this.candleHandlers.emit(e, n), this.reportLatestVisible(this.chart.timeScale().getVisibleLogicalRange()), this.emitLatest();
	}
	setPalette(e) {
		JSON.stringify(e) !== JSON.stringify(this.palette) && (this.palette = e, this.applyPalette());
	}
	setDisplay(e) {
		this.display = {
			...this.display,
			...e
		}, this.applyDisplay(), ("upColor" in e || "downColor" in e) && this.applyPalette();
	}
	setTexts(e) {
		this.texts = xn(this.texts, e), this.applyTexts();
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
		this.markers.setMarkers([...e].sort((e, t) => e.time - t.time).map((e) => ({
			...e,
			time: E(e.time)
		})));
	}
	setPriceLines(e) {
		this.priceLines.forEach((e) => this.layer.candleSeries.removePriceLine(e));
		let t = new Map(e.map((e) => [e.id, e]));
		this.priceLines = [...t.values()].map((e) => this.layer.candleSeries.createPriceLine({
			id: e.id,
			price: e.price,
			color: e.color,
			title: e.title ?? "",
			lineStyle: K[e.dash ?? "dashed"],
			lineWidth: L(e.width ?? 1),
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
		let n = Math.max(0, vn(this.candles, e)), r = this.chart.timeScale().getVisibleLogicalRange(), i = r ? (r.to - r.from) / 2 : 50;
		this.chart.timeScale().setVisibleLogicalRange({
			from: n - i,
			to: n + i
		});
	}
	resetView() {
		let e = this.chart.timeScale();
		e.resetTimeScale(), e.applyOptions({ barSpacing: X }), e.scrollToPosition(this.marginBars(X), !1), this.setAutoScale(!0);
	}
	showCrosshairAt(e) {
		let t = e === null ? void 0 : this.candles[vn(this.candles, e)];
		t ? this.chart.setCrosshairPosition(t.close, E(t.time), this.layer.candleSeries) : this.chart.clearCrosshairPosition();
	}
	formatCrosshairTime(e, t = this.labelContext()) {
		return mn(e, t);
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
				T(e.time, this.timeZone),
				e.open,
				e.high,
				e.low,
				e.close,
				e.volume
			])
		};
	}
	destroy() {
		this.destroyed || (this.destroyed = !0, this.stopListening(), this.wheel?.detach(), this.wheel = null, this.layer.detach(), this.core.detach(), this.markers.detach(), this.watermark.detach(), [
			...Object.values(this.pointerHandlers),
			this.keyHandlers,
			this.wheelHandlers,
			this.candleHandlers,
			this.crosshairHandlers,
			this.seriesHandlers
		].forEach((e) => e.clear()), this.chart.remove(), this.container.classList.remove(In));
	}
	setUp() {
		this.container.classList.add(In), this.stopListening = this.listen(), this.core.attach(this.chart), this.layer.sync(), this.applyPalette(), this.applyDisplay(), this.layer.rebuild(), this.applyTexts(), this.setTimeframe(this.timeframeSeconds), this.setTimeZone(this.timeZone), this.syncWheel(), this.chart.subscribeCrosshairMove(this.onCrosshairMove), this.chart.timeScale().subscribeVisibleLogicalRangeChange(this.onRange);
	}
	priceLook() {
		return {
			candles: this.candles,
			chartType: this.chartType,
			display: this.display,
			palette: this.palette,
			precision: this.precision,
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
			timeAt: (e) => this.timeAt(e)
		};
	}
	listen() {
		return Sn({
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
		let t = !this.wheel || En;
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
		return t.setStretchFactor(e), this.chart.panes()[0]?.setStretchFactor(Pn), this.core.addGrid(this.chart), {
			index: t.paneIndex(),
			remove: gn(() => {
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
		return z(t.coordinateToTime(e) ?? void 0) ?? Ge(this.candles, t.coordinateToLogical(e) ?? void 0, this.timeframeSeconds);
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
			timeZone: this.timeZone
		});
	}
	applyPalette() {
		let e = this.palette;
		this.chart.applyOptions(fn(e)), this.core.applyPalette(e, this.layer.colors(), this.display), this.layer.repaint(), this.renderWatermark();
	}
	applyDisplay() {
		let e = this.display;
		this.chart.applyOptions(dn(e)), this.core.applyDisplay(e, this.palette), this.applyScales(e), this.applyExtras(), this.layer.applyLook(), this.renderWatermark();
	}
	applyScales(e) {
		let t = this.chart.priceScale("right"), n = un[e.scaleMode];
		n !== t.options().mode && (t.applyOptions({ mode: n }), this.setAutoScale(!0)), t.applyOptions({ scaleMargins: {
			top: e.marginTop / 100,
			bottom: e.marginBottom / 100
		} }), this.layer.applyVolumeMargins(), this.chart.applyOptions({ timeScale: { rightOffset: this.marginBars() } });
	}
	applyExtras() {
		this.core.applyExtras(this.display, this.features);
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
		this.chart.applyOptions({ localization: { timeFormatter: (t) => this.formatCrosshairTime(z(t) ?? 0, e) } });
	}
	renderWatermark() {
		let e = this.features.watermark;
		this.watermark.applyOptions({
			visible: this.display.watermark && e !== null,
			lines: [{
				text: e ?? "",
				color: this.palette.watermark,
				fontSize: Fn
			}]
		});
	}
	syncWheel() {
		this.features.wheelZoom !== (this.wheel !== null) && (this.wheel ? (this.wheel.detach(), this.wheel = null) : this.wheel = Mn(this.chart, {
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
		e && e.from < Nn && this.candles.length > 0 && this.events.onNeedMore?.(), this.reportLatestVisible(e), this.core.setRange(e);
	};
	onCrosshairMove = (e) => {
		this.crosshairHandlers.emit(e), this.showFutureTime(e);
		let t = z(e.time);
		e.sourceEvent && t !== null && this.events.onCrosshairTime?.(t), t === null || !e.point ? this.emitLatest() : this.events.onCrosshair?.({
			candle: yn(this.candles, t),
			time: t
		});
	};
	showFutureTime({ point: e, logical: t }) {
		let n = this.candles.at(-1), r = Math.round(t ?? 0) - (this.candles.length - 1);
		if (!e || !n || r <= 0 || !this.display.crosshair) {
			this.core.setFuturePoint(null);
			return;
		}
		let i = ye(n.time, r, this.timeframeSeconds, !1);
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
function Rn(e) {
	for (let [t, n] of [
		[1e9, "B"],
		[1e6, "M"],
		[1e3, "K"]
	]) if (Math.abs(e) >= t) return `${Number((e / t).toFixed(2))}${n}`;
	return String(Number(e.toFixed(2)));
}
function zn(e, t) {
	return `${e >= 0 ? "+" : ""}${e.toFixed(t)}`;
}
var Bn = new Intl.NumberFormat("en-US", {
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
	signDisplay: "exceptZero",
	roundingMode: "halfEven"
});
function Vn(e) {
	return `${e === 0 ? "+0.00" : Bn.format(e)}%`;
}
// src/react/ChartLegend.tsx
var Hn = "-";
function $(e) {
	let t = e.value === void 0 ? Hn : e.value.toFixed(e.digits);
	return /* @__PURE__ */ _("span", { children: [
		e.label,
		" ",
		/* @__PURE__ */ g("b", { children: t })
	] });
}
function Un(e, t, n) {
	if (!e || t === null) return Hn;
	let r = e.close - t, i = t ? r / t * 100 : 0;
	return `${zn(r, n)} (${Vn(i)})`;
}
function Wn({ candle: e, previousClose: t, precision: n, texts: r }) {
	let i = t ?? e?.open ?? null, a = !e || i === null || e.close >= i;
	return /* @__PURE__ */ _("div", {
		className: "legend__ohlc",
		"data-direction": a ? "up" : "down",
		children: [
			/* @__PURE__ */ g($, {
				label: r.open,
				value: e?.open,
				digits: n
			}),
			/* @__PURE__ */ g($, {
				label: r.high,
				value: e?.high,
				digits: n
			}),
			/* @__PURE__ */ g($, {
				label: r.low,
				value: e?.low,
				digits: n
			}),
			/* @__PURE__ */ g($, {
				label: r.close,
				value: e?.close,
				digits: n
			}),
			/* @__PURE__ */ g("b", {
				className: "legend__change",
				children: Un(e, i, n)
			}),
			/* @__PURE__ */ _("span", { children: [
				r.volume,
				" ",
				/* @__PURE__ */ g("b", { children: e ? Rn(e.volume) : Hn })
			] })
		]
	});
}
function Gn(e) {
	return e.title === void 0 && e.instrument === void 0 ? null : /* @__PURE__ */ _("div", {
		className: "legend__title",
		children: [e.title !== void 0 && /* @__PURE__ */ g("strong", { children: e.title }), e.instrument !== void 0 && /* @__PURE__ */ g("span", {
			className: "legend__instrument",
			children: e.instrument
		})]
	});
}
function Kn(e) {
	let { collapsed: t } = e, n = t ? "Expand legend" : "Collapse legend";
	return /* @__PURE__ */ g("div", {
		className: "legend",
		children: /* @__PURE__ */ _("div", {
			className: "legend__head",
			children: [
				/* @__PURE__ */ g(Gn, {
					title: e.title,
					instrument: e.instrument
				}),
				!t && /* @__PURE__ */ g(Wn, {
					candle: e.info.candle ?? e.last,
					previousClose: e.previousClose,
					precision: e.precision,
					texts: e.texts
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
var qn = {
	candle: null,
	time: null
};
function Jn(e) {
	return e === void 0 || e === "dark" ? re.dark : e === "light" ? re.light : e;
}
function Yn(e, t) {
	let [n, r] = h(qn), [i, a] = h(null), o = m(t);
	return o.current = t, p(() => {
		let t = e.current;
		if (!t) return;
		let n = o.current, i = new Ln(t, {
			palette: Jn(n.theme),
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
	}, [e]), Xn(i, t), n;
}
function Xn(e, t) {
	p(() => e?.setPalette(Jn(t.theme)), [e, t.theme]), p(() => {
		t.timeZone !== void 0 && e?.setTimeZone(t.timeZone);
	}, [e, t.timeZone]), p(() => e?.setTimeframe(t.timeframe), [e, t.timeframe]), p(() => e?.setPrecision(t.precision), [e, t.precision]), p(() => {
		t.chartType !== void 0 && e?.setChartType(t.chartType);
	}, [e, t.chartType]), p(() => {
		t.display && e?.setDisplay(t.display);
	}, [e, t.display]), p(() => {
		t.texts && e?.setTexts(t.texts);
	}, [e, t.texts]), p(() => {
		t.features && e?.setFeatures(t.features);
	}, [e, t.features]), p(() => e?.setMarkers(t.markers ?? []), [e, t.markers]), p(() => e?.setPriceLines(t.priceLines ?? []), [e, t.priceLines]), p(() => e?.setCandles(t.candles), [e, t.candles]);
}
// src/react/TradeChart.tsx
function Zn(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = Math.floor((n + r) / 2), a = e[i]?.time ?? 0;
		if (a === t) return i;
		a < t ? n = i + 1 : r = i - 1;
	}
	return -1;
}
function Qn(e) {
	let t = m(null), [n, r] = h(!1), i = Yn(t, e), { candles: a, legend: o } = e, s = a.at(-1) ?? null, c = i.candle ? Zn(a, i.candle.time) : -1, l = c < 0 ? a.at(-2) : a[c - 1];
	return /* @__PURE__ */ _("div", {
		className: ["trade-chart-host", e.className].filter(Boolean).join(" "),
		children: [/* @__PURE__ */ g("div", {
			ref: t,
			className: "trade-chart-host__canvas"
		}), o !== !1 && /* @__PURE__ */ g(Kn, {
			info: i,
			last: s,
			previousClose: l?.close ?? null,
			precision: e.precision,
			texts: {
				...se.legend,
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
var $n = "0.0.0";
export { Xe as BarCountdownPrimitive, re as CHART_PALETTES, lt as CHART_TYPES, ct as CHART_TYPE_GROUPS, Kn as ChartLegend, oe as DEFAULT_DISPLAY, Tn as DEFAULT_FEATURES, se as DEFAULT_TEXTS, ze as FIGURE_SPACE, bt as FUTURE_SHARE, Ze as FutureTimeLabel, et as HighLowLines, vt as MAX_WHEEL_STEP, yt as MIN_VISIBLE_BARS, st as PriceZoom, rt as RoundPricesPrimitive, Vt as SessionBreaksPrimitive, Re as TimeLabels, Qn as TradeChart, Ln as TradeChartCore, $n as VERSION, _t as WHEEL_ZOOM, gt as WHEEL_ZOOM_RATE, Lt as WeekendsPrimitive, We as averageClose, Qe as barsInRange, Ke as candleUpdateKind, Ht as candlesKind, At as clampRight, R as closedBarsOf, y as colorWithOpacity, ae as contrastText, ht as createCrosshairBus, jt as cursorLogical, Ge as extrapolateTime, U as formatCountdown, T as formatDateTime, Dt as futureLimit, zt as hasSessionBreaks, dt as heikinAshi, $e as highLow, ut as isChartType, W as labelTextColor, le as localDayStart, pt as logicalToX, te as mix, Ue as nextHeikinAshi, Be as padPrice, nt as roundPrices, He as sameClosedBars, F as scaleFormat, Bt as sessionBreakIndexes, z as timeToSeconds, L as toLineWidth, Yn as useTradeChart, Et as wheelIntent, Tt as wheelPixels, mt as xToLogical, w as zoneOffsetSeconds, I as zoomPriceRange, kt as zoomSpan };
