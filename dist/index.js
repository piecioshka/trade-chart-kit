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
var oe = ["visible", "all"], se = {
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
}, ce = {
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
}, b = 86400, x = (e) => String(e).padStart(2, "0"), le = /* @__PURE__ */ new Map();
function ue(e, t) {
	let n = le.get(t);
	n || (n = new Intl.DateTimeFormat("en-US", {
		timeZone: t,
		hourCycle: "h23",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric"
	}), le.set(t, n));
	let r = Object.fromEntries(n.formatToParts(/* @__PURE__ */ new Date(e * 1e3)).map((e) => [e.type, Number(e.value)]));
	return {
		year: r.year ?? 1970,
		month: r.month ?? 1,
		day: r.day ?? 1,
		hour: r.hour ?? 0,
		minute: r.minute ?? 0
	};
}
function S(e, t) {
	let { year: n, month: r, day: i, hour: a, minute: o } = ue(e, t);
	return Date.UTC(n, r - 1, i, a, o) / 1e3;
}
function C(e, t) {
	let n = Math.floor(e / 60) * 60;
	return S(n, t) - n;
}
function de(e, t) {
	let n = S(e, t), r = Math.floor(n / b) * b;
	return r - C(r - C(e, t), t);
}
function fe(e) {
	let t = /* @__PURE__ */ new Map(), n = (t) => S(t, e) - t;
	return (r) => {
		let i = Math.floor(r / b) * b, a = t.get(i);
		if (a === void 0) {
			let e = n(i);
			a = e === n(i + b) ? e : null, t.set(i, a);
		}
		return a === null ? S(r, e) : r + a;
	};
}
function pe(e, t) {
	let { year: n, month: r, day: i } = ue(e, t);
	return `${n}-${x(r)}-${x(i)}`;
}
function w(e, t) {
	let { hour: n, minute: r } = ue(e, t);
	return `${pe(e, t)} ${x(n)}:${x(r)}`;
}
// src/render/dash.ts
function me(e, t) {
	return e === "dashed" ? [t * 4, t * 3] : e === "dotted" ? [.01, t * 2.5] : [];
}
// src/time/time.ts
var T = (e) => e, E = 2629746, D = 86400, O = 7 * D, he = 4 * D, k = 5 * D;
function ge(e) {
	let t = e - he, n = Math.floor(t / O);
	return n * k + Math.min(t - n * O, k);
}
var A = (e) => e >= 2629746 && e % 2629746 == 0, _e = (e) => e <= D;
function ve(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return t.getUTCFullYear() * 12 - 23640 + t.getUTCMonth();
}
function j(e) {
	return Date.UTC(1970, e, 1) / 1e3;
}
function ye(e) {
	let t = ve(e), n = j(t);
	return t + (e - n) / (j(t + 1) - n);
}
function M(e, t, n, r) {
	if (A(n)) {
		let r = ye(e) + t * n / E, i = Math.floor(r), a = j(i);
		return a + (r - i) * (j(i + 1) - a);
	}
	if (!r) return e + t * n;
	let i = ge(e) + t * n, a = Math.floor(i / k);
	return he + a * O + (i - a * k);
}
function be(e, t, n, r) {
	return A(n) ? (ye(t) - ye(e)) * E / n : (r ? ge(t) - ge(e) : t - e) / n;
}
function xe(e, t) {
	if (A(t)) {
		let n = t / E;
		return j(Math.floor(ve(e) / n) * n);
	}
	let n = t % O === 0 ? he : 0;
	return Math.floor((e - n) / t) * t + n;
}
function Se(e, t) {
	return A(t) ? j(ve(e) + t / E) : e + t;
}
// src/time/timeTicks.ts
var Ce = 60, we = 3600, N = 24 * we, P = 30 * N, Te = 12 * P, Ee = 12, De = [
	...[
		1,
		2,
		5,
		10,
		15,
		30
	].map((e) => e * Ce),
	...[
		1,
		2,
		3,
		4,
		6,
		12
	].map((e) => e * we),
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
	].map((e) => e * Te)
], F = {
	time: 0,
	day: 1,
	month: 2,
	year: 3
};
function Oe(e) {
	let t = (t) => Math.abs(Math.log(t / e));
	return De.reduce((e, n) => t(n) < t(e) ? n : e);
}
function ke(e, t, n) {
	let r = [];
	for (let i = Math.ceil(e / n) * n; i <= t; i += n) r.push(i);
	return r;
}
function Ae(e, t, n, r) {
	let i = new Date(Date.UTC(n, t + 1, 0)).getUTCDate(), a = [];
	for (let t = 0; t < i - r / 2; t += r) a.push(e + t * N);
	return a;
}
function je(e, t, n) {
	if (n < N) return ke(e, t, n);
	let r = [], i = /* @__PURE__ */ new Date(e * 1e3), a = i.getUTCFullYear();
	for (let e = i.getUTCMonth();; e += 1) {
		let i = Date.UTC(a, e, 1) / 1e3;
		if (i > t) return r;
		n < P ? r.push(...Ae(i, e, a, n / N)) : (a * 12 + e) % (n / P) === 0 && r.push(i);
	}
}
function Me(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return e % N === 0 ? t.getUTCDate() === 1 ? t.getUTCMonth() === 0 ? F.year : F.month : F.day : F.time;
}
function Ne({ times: e, barSeconds: t, skipWeekends: n }, r) {
	let i = e.length - 1, a = e[i] ?? 0;
	if (r > a) return i + Math.ceil(be(a, r, t, n));
	let o = 0, s = i;
	for (; o < s;) {
		let t = Math.floor((o + s) / 2);
		(e[t] ?? 0) < r ? o = t + 1 : s = t;
	}
	return o;
}
function Pe(e) {
	let { times: t, barSeconds: n, skipWeekends: r, months: i, timeZone: a } = e, o = t.length - 1, s = t[o], c = Math.max(0, Math.ceil(e.from)), l = Math.floor(e.to);
	if (s === void 0 || l < c) return [];
	let u = (e) => t[e] ?? M(s, e - o, n, r), d = (e.to - e.from) * n * (r ? 1.4 : 1), f = Oe(Math.max(n, d / Math.max(1, Math.min(Ee, e.fits)))), p = S(u(c), a), m = S(u(l), a), h = p - u(c), g = /* @__PURE__ */ new Map();
	return je(p, m, f).forEach((t) => {
		if (t < p || t > m) return;
		let n = t - h, r = Ne(e, t - (S(n, a) - n)), o = Me(t), s = g.get(r);
		if (r > l || s && s.rank >= o) return;
		let c = w(u(r), a), d = /* @__PURE__ */ new Date(t * 1e3), f = [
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
var Fe = (e) => [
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
].join(), Ie = 60, Le = 8, Re = 6, ze = class {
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
			fits: Math.floor(e / Ie)
		}, i = Fe(r);
		i !== this.key && (this.key = i, this.ticks = Pe(r));
		let a = this.state.times.length - 1, o = t.timeToCoordinate(T(this.state.times[a] ?? 0));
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
			l < 0 || u > t || c.some((e) => l < e.right + Le && u > e.left - Le) || (c.push({
				left: l,
				right: u
			}), e.fillText(a.text, n, Re + r / 4 + r / 2));
		});
	}
	drawGrid(e, t, n) {
		let { grid: r, gridColor: i } = this.state;
		r.visible && (e.strokeStyle = i, e.lineWidth = 1, e.setLineDash(me(r.dash, 1)), e.beginPath(), this.visible(t).forEach(({ x: t }) => {
			e.moveTo(Math.round(t) + .5, 0), e.lineTo(Math.round(t) + .5, n);
		}), e.stroke(), e.setLineDash([]));
	}
}, Be = " ", Ve = (e, t) => ` ${e.toFixed(t)} `;
function He(e) {
	return {
		type: "custom",
		minMove: 10 ** -e,
		formatter: (t) => Ve(t, e)
	};
}
var Ue = 1e4;
function We({ from: e, to: t }, n, r) {
	if (!r) {
		let r = (e + t) / 2, i = (t - e) / 2 * n;
		return {
			from: r - i,
			to: r + i
		};
	}
	let i = Math.max(e, t / Ue), a = Math.sqrt(i * t), o = Math.min(Math.sqrt(t / i) ** n, Math.sqrt(Ue));
	return {
		from: a / o,
		to: a * o
	};
}
function I(e) {
	return e <= 1 ? 1 : e === 2 ? 2 : e === 3 ? 3 : 4;
}
var L = (e) => ({
	length: e.length,
	first: e.length > 1 ? e[0] : void 0,
	last: e.at(-2)
}), Ge = (e, t) => e.length === t.length && e.first === t.first && e.last === t.last;
function Ke(e, t) {
	let n = (t.open + t.high + t.low + t.close) / 4, r = e ? (e.open + e.close) / 2 : (t.open + t.close) / 2;
	return {
		...t,
		open: r,
		close: n,
		high: Math.max(t.high, r, n),
		low: Math.min(t.low, r, n)
	};
}
var R = (e) => typeof e == "number" ? e : null;
function qe(e) {
	return e.length === 0 ? 0 : e.reduce((e, t) => e + t.close, 0) / e.length;
}
function Je(e, t, n, r = !1) {
	let i = e.at(-1), a = e[0];
	return t === void 0 || !i || !a ? null : t < 0 ? a.time : M(i.time, Math.round(t - (e.length - 1)), n, r);
}
function Ye(e, t) {
	let n = e[0];
	return {
		tail: n !== void 0 && t[0]?.time === n.time && (t.length === e.length || t.length === e.length + 1),
		prepend: e.length > 0 && t.length > e.length && t.at(-1)?.time === e.at(-1)?.time
	};
}
// src/primitives/barCountdown.ts
var Xe = 60, z = 3600, Ze = 24 * z, Qe = 5, $e = (e) => e.replace(/\d/g, "0"), B = (e) => String(e).padStart(2, "0");
function V(e) {
	let t = Math.max(0, Math.floor(e));
	if (t >= Ze) return `${Math.floor(t / Ze)}d ${B(Math.floor(t % Ze / z))}h`;
	let n = Math.floor(t / z), r = `${B(Math.floor(t % z / Xe))}:${B(t % Xe)}`;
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
var et = class {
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
			return e === null ? "" : " " + $e(V(e));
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
		let r = Se(t.time, n) - Date.now() / 1e3;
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
		let { y: i, text: a, padding: o, labelHeight: s } = r, c = Math.ceil(e.measureText(r.priceText.replace(/[2-9]/g, "0")).width), l = Math.ceil(e.measureText($e(a)).width), u = e.measureText(" ").width, d = (e) => Math.round((1 + o * 2 + e + Qe) * t), f = d(c), p = Math.max(1, Math.floor(n)), m = Math.round(s * n);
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
		e.fillText(o, (Qe + s + i) * t, a + r / 2 + f);
	}
}, tt = class {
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
		let t = e.timeToCoordinate(T(this.point.last));
		return t === null ? null : t + this.point.bars * e.options().barSpacing;
	}
};
// src/primitives/highLow.ts
function nt(e, t) {
	if (!t) return e;
	let n = Math.max(0, Math.floor(t.from)), r = Math.min(e.length - 1, Math.ceil(t.to));
	return r < n ? [] : e.slice(n, r + 1);
}
function rt(e) {
	if (e.length === 0) return null;
	let t = -1e400, n = 1e400;
	for (let r of e) t = Math.max(t, r.high), n = Math.min(n, r.low);
	return {
		high: t,
		low: n
	};
}
var it = class {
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
		let e = rt(this.mode === "visible" ? nt(this.candles, this.range) : this.candles);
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
}, at = 5;
function ot(e) {
	let t = [...e].sort((e, t) => e - t), n = t.slice(1).map((e, n) => e - (t[n] ?? e)).filter((e) => e > 0);
	if (n.length === 0) return [];
	let r = Math.min(...n), i = 10 ** (Math.floor(Math.log10(r) + 1e-6) + 1);
	return e.filter((e) => Math.abs(e / i - Math.round(e / i)) < 1e-6);
}
var st = class {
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
			...He(e),
			tickmarksFormatter: (t) => {
				this.prices = this.showsPrices() ? ot(t) : [];
				let n = new Set(this.prices);
				return t.map((t) => n.has(t) ? "" : Ve(t, e));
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
		let o = Math.round(at + n / 12 * at);
		this.prices.forEach((n) => {
			let r = t.series.priceToCoordinate(n);
			if (r === null) return;
			let i = n.toFixed(this.precision), s = e.measureText(i), c = (s.actualBoundingBoxAscent - s.actualBoundingBoxDescent) / 2;
			e.fillText(i, o + a, r + c);
		});
	}
}, ct = 20, lt = ({ from: e, to: t }, n) => {
	let r = (e) => Math.log10(e + 10 ** -n) + n;
	return {
		from: r(e),
		to: r(t)
	};
};
function ut(e, t) {
	e.setVisibleRange(lt(t, ct));
	let n = e.getVisibleRange();
	if (!n) return;
	let r = Math.round(Math.log10(n.to / t.to));
	e.setVisibleRange(lt(t, ct - r));
}
var dt = class {
	last = null;
	zoom(e, t) {
		let { mode: n } = e.options(), r = e.getVisibleRange();
		if (!r || (n === l.Normal && e.setVisibleRange(We(r, t, !1)), n !== l.Logarithmic)) return;
		let i = We(this.last?.reported.from === r.from && this.last.reported.to === r.to && this.last ? this.last.exact : r, t, !0);
		ut(e, i);
		let a = e.getVisibleRange();
		this.last = a && {
			exact: i,
			reported: a
		};
	}
}, ft = [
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
], pt = ft.flat(), mt = (e) => pt.some((t) => t === e);
function U(e) {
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
var W = (e) => e;
function ht(e, t) {
	let n = e.logicalToCoordinate(W(t)), r = e.logicalToCoordinate(W(t + 1));
	return n === null || r === null ? null : r - n;
}
function gt(e, t) {
	let n = Math.floor(t), r = e.logicalToCoordinate(W(n)), i = ht(e, n);
	return r === null || i === null ? null : r + (t - n) * i;
}
function _t(e, t) {
	let n = e.coordinateToLogical(t);
	if (n === null) return null;
	let r = e.logicalToCoordinate(W(n)), i = ht(e, n);
	return r === null || !i ? null : n + (t - r) / i;
}
// src/math/crosshairBus.ts
function vt() {
	let e = /* @__PURE__ */ new Set();
	return {
		publish: (t, n) => e.forEach((e) => e(t, n)),
		subscribe(t) {
			return e.add(t), () => e.delete(t);
		}
	};
}
// src/wheelZoom.ts
var yt = .002, bt = .0015, xt = 100, St = 5, Ct = .9, wt = 33, Tt = 400, Et = 30, Dt = .01;
function Ot(e, t) {
	return t === 1 ? e * wt : t === 2 ? e * Tt : e;
}
function kt(e) {
	return e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? "pan" : e.metaKey || e.ctrlKey ? "zoom-cursor" : "zoom-last";
}
function At(e, t) {
	return (n) => e + Math.max(t, Ct * n) + .5;
}
function jt(e, t, n) {
	let r = e, i = t;
	for (let e = 0; e < Et; e += 1) {
		let e = (r + i) / 2;
		n(e) ? r = e : i = e;
	}
	return r;
}
function Mt(e, t, n, r, i = 5) {
	let a = e.to - e.from;
	if (!(a > 0) || !Number.isFinite(t)) return e;
	let o = Math.min(e.to, Math.max(e.from, t)), s = (o - e.from) / a, c = a * Math.exp(n * yt);
	c = Math.max(c, Math.min(a, i));
	let l = Math.min(r.min, e.from);
	s > 0 && (c = Math.min(c, (o - l) / s));
	let u = (t) => o + (1 - s) * t <= Math.max(r.maxRight(t), e.to) + Dt;
	c > a && !u(c) && (c = jt(a, c, u));
	let d = o - s * c;
	return {
		from: d,
		to: d + c
	};
}
function Nt(e, t) {
	let n = t(e.to - e.from), r = e.to - n;
	return r <= Dt ? e : {
		from: e.from - r,
		to: n
	};
}
function Pt(e, t, n) {
	return e.to - (n - 1 - t) * (e.to - e.from) / n;
}
// src/time/weekends.ts
var Ft = 86400, It = 4;
function G(e) {
	let t = (Math.floor(e / Ft) + It) % 7;
	return t === 0 || t === 6;
}
function Lt(e, t, n) {
	if (!_e(t)) return [];
	let r = t < Ft ? fe(n) : (e) => e, i = [];
	return e.forEach((e, t) => {
		if (!G(r(e))) return;
		let n = i.at(-1);
		n && n[1] === t - 1 ? n[1] = t : i.push([t, t]);
	}), i;
}
function Rt(e, t) {
	return _e(t) ? e.filter((e) => !G(e.time)) : e;
}
function zt(e, t, n) {
	let r = e[t], i = e[n];
	return r === void 0 || i === void 0 ? [] : [{
		before: e[t - 1],
		first: r,
		last: i,
		after: e[n + 1]
	}];
}
var Bt = class {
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
		let r = Lt(e, t, n);
		this.spans = r.flatMap(([t, n]) => zt(e, t, n)), this.params?.requestUpdate();
	}
	paneViews() {
		return this.visible ? [this.paneView] : [];
	}
	draw(e, t) {
		let n = this.params?.chart.timeScale();
		if (!n) return;
		let r = n.options().barSpacing / 2, i = (e) => e === void 0 ? null : n.timeToCoordinate(T(e));
		e.fillStyle = this.color, this.spans.forEach((n) => {
			let a = i(n.first), o = i(n.last);
			if (a === null || o === null) return;
			let s = i(n.before), c = i(n.after), l = s === null ? a - r : (s + a) / 2, u = c === null ? o + r : (o + c) / 2;
			e.fillRect(Math.round(l), 0, Math.round(u) - Math.round(l), t);
		});
	}
}, Vt = 86400;
function Ht(e) {
	return e < Vt;
}
function Ut(e, t, n, r = !1) {
	if (!Ht(t)) return [];
	let i = fe(n), a = e.map(i), o = (e) => Math.floor(e / Vt);
	return a.flatMap((e, t) => {
		let n = a[t - 1];
		return n !== void 0 && o(n) !== o(e) && !(r && G(e)) ? [t] : [];
	});
}
var Wt = class {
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
		this.pairs = Ut(e, t, n, r).flatMap((t) => {
			let n = e[t - 1], r = e[t];
			return n === void 0 || r === void 0 ? [] : [[n, r]];
		}), this.params?.requestUpdate();
	}
	paneViews() {
		return this.visible ? [this.paneView] : [];
	}
	draw(e, t) {
		let n = this.params?.chart.timeScale();
		n && (e.strokeStyle = this.color, e.lineWidth = this.width, e.setLineDash(me(this.dash, this.width)), e.lineCap = "round", this.pairs.forEach(([r, i]) => {
			let a = n.timeToCoordinate(T(r)), o = n.timeToCoordinate(T(i));
			if (a === null || o === null) return;
			let s = (a + o) / 2;
			e.beginPath(), e.moveTo(Math.round(s) + .5, 0), e.lineTo(Math.round(s) + .5, t), e.stroke();
		}));
	}
};
// src/core/candleUpdates.ts
function Gt(e, t) {
	let { tail: n, prepend: r } = Ye(e, t);
	return n ? t.length === e.length ? "tick" : "append" : r ? "prepend" : "reset";
}
// src/core/priceSeries.ts
var K = {
	solid: s.Solid,
	dashed: s.Dashed,
	dotted: s.Dotted
}, Kt = /* @__PURE__ */ new Set([
	"line",
	"step",
	"lineMarkers",
	"area",
	"baseline"
]), qt = (e) => e === "candles" || e === "hollow" || e === "footprint", q = (e) => ({
	time: T(e.time),
	open: e.open,
	high: e.high,
	low: e.low,
	close: e.close
}), J = (e, t) => ({
	time: T(e.time),
	value: e.volume,
	color: e.close >= e.open ? t.volumeUp : t.volumeDown
});
function Jt(e, t, n) {
	let r = {
		time: T(e.time),
		value: e.close
	};
	if (t !== "columns") return r;
	let i = e.close >= e.open ? n.up : n.down;
	return {
		...r,
		color: y(i, 60)
	};
}
function Yt(e, t, n) {
	return e === "heikinAshi" ? U(t).map(q) : e === "bars" ? t.map(q) : t.map((t) => Jt(t, e, n));
}
var Xt = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t,
	borderUpColor: e,
	borderDownColor: t,
	wickUpColor: e,
	wickDownColor: t
}), Zt = ({ up: e, down: t }) => ({
	topLineColor: e,
	topFillColor1: y(e, 28),
	topFillColor2: y(e, 4),
	bottomLineColor: t,
	bottomFillColor1: y(t, 4),
	bottomFillColor2: y(t, 28)
}), Qt = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t
}), $t = ({ line: e }) => ({
	lineColor: e,
	topColor: y(e, 28),
	bottomColor: y(e, 2)
}), en = ({ line: e }) => ({ color: e });
function Y(e, t) {
	return (n, r) => n.addSeries(o, {
		...en(r),
		lineType: e,
		pointMarkersVisible: t
	}, 0);
}
var tn = {
	bars: (e, n) => e.addSeries(t, {
		...Qt(n),
		thinBars: !1
	}, 0),
	heikinAshi: (e, t) => e.addSeries(r, Xt(t), 0),
	area: (t, n) => t.addSeries(e, $t(n), 0),
	baseline: (e, t, r) => e.addSeries(n, {
		baseValue: {
			type: "price",
			price: qe(r)
		},
		...Zt(t)
	}, 0),
	columns: (e) => e.addSeries(a, {}, 0),
	line: Y(c.Simple, !1),
	lineMarkers: Y(c.Simple, !0),
	step: Y(c.WithSteps, !1)
};
function nn(e, t, n, r) {
	return (tn[t] ?? Y(c.Simple, !1))(e, n, r);
}
var rn = {
	bars: Qt,
	heikinAshi: Xt,
	area: $t,
	baseline: Zt,
	columns: () => ({})
};
function an(e, t, n, r) {
	let i = (rn[t] ?? en)(n);
	e.applyOptions(i), t === "columns" && e.setData(Yt(t, r, n));
}
var on = class {
	bars = L([]);
	previous;
	next(e, t) {
		let n = L(e);
		return Ge(n, this.bars) || (this.bars = n, this.previous = U(e.slice(0, -1)).at(-1)), Ke(this.previous, t);
	}
};
function sn(e, t, n, r, i) {
	let a = n.at(-1);
	a && (t === "heikinAshi" ? e.update(q(i.next(n, a))) : t === "bars" ? e.update(q(a)) : e.update(Jt(a, t, r)));
}
function cn(e, t, n) {
	let r = !qt(e), i = e === "hollow" || t.hollow, a = (e) => r ? "transparent" : e;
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
function ln(e, t) {
	return {
		priceLineVisible: e.lastPriceLine,
		priceLineWidth: I(1),
		priceLineStyle: s.Dashed,
		lastValueVisible: e.lastPriceLabel,
		priceLineColor: t
	};
}
var un = (e) => Kt.has(e) ? {
	lineWidth: I(2),
	lineStyle: s.Solid
} : {}, dn = class {
	series;
	weekends = new Bt();
	sessionBreaks = new Wt();
	timeLabels = new ze();
	futureTime = new tt();
	highLow;
	countdown = new et();
	constructor(e) {
		this.series = e, this.highLow = new it(e);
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
		this.highLow.setMode(e.highLowRange), this.highLow.setLine(I(e.highLowWidth), K[e.highLowDash]), this.highLow.setColor(e.highLowColor ?? t.highLow), this.weekends.update({ visible: e.weekends }), this.timeLabels.update({ grid: {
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
}, fn = 86400, pn = {
	normal: l.Normal,
	log: l.Logarithmic,
	percent: l.Percentage
}, X = 1.5;
function mn(e) {
	let t = {
		width: I(e.crosshairWidth),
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
function hn(e) {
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
var gn = (e, t) => (/* @__PURE__ */ new Date(S(e, t) * 1e3)).getUTCDay();
function _n(e, t) {
	let { weekdays: n, timeZone: r, timeframeSeconds: i } = t;
	return `${n[gn(e, r)] ?? ""} ${(i < fn ? w : pe)(e, r)}`.trim();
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
}, vn = class {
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
function yn(e) {
	let t = !1;
	return () => {
		t || (t = !0, e());
	};
}
// src/core/coreChart.ts
var bn = () => ({
	down: new Z(),
	move: new Z(),
	up: new Z(),
	click: new Z(),
	dblclick: new Z()
});
function xn(e, t) {
	let n = 0, r = e.length - 1, i = -1;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2);
		(e[a]?.time ?? 0) <= t ? (i = a, n = a + 1) : r = a - 1;
	}
	return i;
}
function Sn(e, t) {
	let n = e[xn(e, t)];
	return n?.time === t ? n : null;
}
function Cn(e, t) {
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
function wn(e, t = {}) {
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
function Tn(e) {
	let { container: t, pointer: n } = e, r = t.ownerDocument, i = !1, a = !1, o = (t, r) => n[t].count() > 0 && n[t].handled(e.hit(r)), s = [
		Q(t, "pointerdown", (t) => {
			i = !0, o("down", t) && (a = !0, e.lockInput(!0));
		}, !0),
		En(r, "pointerup", (n) => {
			let r = n.target instanceof Node && t.contains(n.target);
			(i || r) && (i = !1, o("up", n), a && e.lockInput(!1), a = !1, e.pointerUp());
		}),
		Q(t, "pointermove", (e) => o("move", e)),
		Q(t, "pointerleave", () => e.pointerLeft()),
		Q(t, "click", (e) => o("click", e)),
		Q(t, "dblclick", (e) => o("dblclick", e)),
		En(r, "keydown", (n) => {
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
function En(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
// src/core/priceLayer.ts
var Dn = class {
	chart;
	look;
	onSeriesChange;
	candleSeries;
	typeSeries = null;
	volume = null;
	primitives = new vn();
	roundPrices = new st();
	roundPricesAttached = !1;
	heikinAshiTail = new on();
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
		this.candleSeries.setData(e.map(q)), this.typeSeries?.setData(Yt(t, e, this.colors())), this.volume?.setData(e.map((e) => J(e, n)));
	}
	updateTail() {
		let { candles: e, chartType: t, palette: n } = this.look(), r = e.at(-1);
		r && (this.candleSeries.update(q(r)), this.volume?.update(J(r, n)), this.typeSeries && sn(this.typeSeries, t, e, this.colors(), this.heikinAshiTail));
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
		this.candleSeries.applyOptions(cn(e, t, this.colors()));
		let r = ln(t, n.lastPriceLine);
		this.candleSeries.applyOptions(this.typeSeries ? {
			priceLineVisible: !1,
			lastValueVisible: !1
		} : r), this.typeSeries?.applyOptions({
			...r,
			...un(e)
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
		this.typeSeries && an(this.typeSeries, t, this.colors(), e), this.repaintVolume(), this.applyLook();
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
		return this.roundPricesAttached ? this.roundPrices.format(e) : He(e);
	}
	createTypeSeries() {
		let { candles: e, chartType: t } = this.look();
		if (qt(t)) return null;
		let n = nn(this.chart, t, this.colors(), e);
		return n.applyOptions({ priceFormat: this.priceFormat() }), n.setData(Yt(t, e, this.colors())), n;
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
}, On = {
	volume: !0,
	wheelZoom: !0,
	highLow: !0,
	barCountdown: !0,
	roundPrices: !0,
	watermark: null
}, kn = {
	mouseWheel: !1,
	pinch: !0,
	axisPressedMouseMove: !0,
	axisDoubleClickReset: !0
}, An = .8, jn = (e) => ({
	from: e.from - .5,
	to: e.to + .5
}), Mn = (e) => ({
	from: e.from + .5,
	to: e.to - .5
});
function Nn(e, { clientX: t, clientY: n }) {
	let r = e.panes().findIndex((e) => {
		let t = e.getHTMLElement()?.getBoundingClientRect();
		return t !== void 0 && n >= t.top && n < t.bottom;
	});
	if (r < 0) return null;
	let i = e.priceScale("right", r);
	return t < e.chartElement().getBoundingClientRect().right - i.width() ? null : i;
}
function Pn(e, t, n) {
	let r = Nn(e, n);
	if (!r) return !1;
	let i = Math.max(-100, Math.min(100, n.deltaY));
	return i !== 0 && t.zoom(r, Math.exp(i * bt)), !0;
}
function Fn(e, t) {
	let n = e.chartElement(), r = e.timeScale(), i = new dt();
	e.applyOptions({
		handleScale: kn,
		timeScale: { fixRightEdge: !1 }
	});
	let a = () => At(t.lastIndex(), t.rightOffset()), o = null, s = () => o ?? r.getVisibleLogicalRange(), c = (e) => {
		let t = Mn(e);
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
		return Pt(i, t - n.getBoundingClientRect().left - o, a);
	}, u = (e, t) => {
		let n = Ot(e.deltaY, e.deltaMode) * An / r.options().barSpacing;
		c(Nt({
			from: t.from + n,
			to: t.to + n
		}, a()));
	}, d = (e) => {
		let n = kt(e);
		if (n === "pan" && e.deltaX !== 0) return !1;
		let r = s(), i = t.lastIndex();
		if (r === null || i < 0 || e.deltaY === 0) return !1;
		let o = jn(r);
		if (n === "pan") return u(e, o), !0;
		let d = n === "zoom-cursor" ? l(e.clientX, o) ?? i : i, f = Ot(e.deltaY, e.deltaMode);
		return c(Mt(o, d, f, {
			min: -.5,
			maxRight: a()
		})), !0;
	}, f = (t) => !Pn(e, i, t) && !d(t) ? !1 : (t.preventDefault(), t.stopPropagation(), !0), p = (e) => {
		if (e === null || o !== null || t.lastIndex() < 0) return;
		let n = jn(e), r = Nt(n, a());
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
var In = 30, Ln = 3, Rn = 56, zn = "trade-chart", Bn = class {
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
	pointerHandlers = bn();
	keyHandlers = new Z();
	wheelHandlers = new Z();
	candleHandlers = new Z();
	crosshairHandlers = new Z();
	seriesHandlers = new Z();
	stopListening = () => void 0;
	destroyed = !1;
	constructor(e, t, n = {}) {
		this.container = e, this.events = n, this.palette = t.palette, this.display = {
			...se,
			...t.display
		}, this.texts = wn(ce, t.texts), this.timeZone = t.timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone, this.timeframeSeconds = t.timeframeSeconds, this.precision = t.precision, this.chartType = t.chartType ?? "candles", this.features = {
			...On,
			...t.features
		}, this.chart = Cn(e, this.display.marginRight), this.layer = new Dn(this.chart, () => this.priceLook(), (e) => this.seriesHandlers.emit(e)), this.core = new dn(this.layer.candleSeries), this.markers = d(this.layer.candleSeries, [], { autoScale: !1 }), this.watermark = this.createWatermark(), this.extensions = this.createExtensions(), this.setUp();
	}
	setCandles(e) {
		let t = this.candles, n = Gt(t, e);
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
		this.texts = wn(this.texts, e), this.applyTexts();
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
			time: T(e.time)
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
		let n = Math.max(0, xn(this.candles, e)), r = this.chart.timeScale().getVisibleLogicalRange(), i = r ? (r.to - r.from) / 2 : 50;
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
		let t = e === null ? void 0 : this.candles[xn(this.candles, e)];
		t ? this.chart.setCrosshairPosition(t.close, T(t.time), this.layer.candleSeries) : this.chart.clearCrosshairPosition();
	}
	formatCrosshairTime(e, t = this.labelContext()) {
		return _n(e, t);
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
		this.destroyed || (this.destroyed = !0, this.stopListening(), this.wheel?.detach(), this.wheel = null, this.layer.detach(), this.core.detach(), this.markers.detach(), this.watermark.detach(), [
			...Object.values(this.pointerHandlers),
			this.keyHandlers,
			this.wheelHandlers,
			this.candleHandlers,
			this.crosshairHandlers,
			this.seriesHandlers
		].forEach((e) => e.clear()), this.chart.remove(), this.container.classList.remove(zn));
	}
	setUp() {
		this.container.classList.add(zn), this.stopListening = this.listen(), this.core.attach(this.chart), this.layer.sync(), this.applyPalette(), this.applyDisplay(), this.layer.rebuild(), this.applyTexts(), this.setTimeframe(this.timeframeSeconds), this.setTimeZone(this.timeZone), this.syncWheel(), this.chart.subscribeCrosshairMove(this.onCrosshairMove), this.chart.timeScale().subscribeVisibleLogicalRangeChange(this.onRange);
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
		return Tn({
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
		let t = !this.wheel || kn;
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
		return t.setStretchFactor(e), this.chart.panes()[0]?.setStretchFactor(Ln), this.core.addGrid(this.chart), {
			index: t.paneIndex(),
			remove: yn(() => {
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
		return R(t.coordinateToTime(e) ?? void 0) ?? Je(this.candles, t.coordinateToLogical(e) ?? void 0, this.timeframeSeconds);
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
		this.chart.applyOptions(hn(e)), this.core.applyPalette(e, this.layer.colors(), this.display), this.layer.repaint(), this.renderWatermark();
	}
	applyDisplay() {
		let e = this.display;
		this.chart.applyOptions(mn(e)), this.core.applyDisplay(e, this.palette), this.applyScales(e), this.applyExtras(), this.layer.applyLook(), this.renderWatermark();
	}
	applyScales(e) {
		let t = this.chart.priceScale("right"), n = pn[e.scaleMode];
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
		this.chart.applyOptions({ localization: { timeFormatter: (t) => this.formatCrosshairTime(R(t) ?? 0, e) } });
	}
	renderWatermark() {
		let e = this.features.watermark;
		this.watermark.applyOptions({
			visible: this.display.watermark && e !== null,
			lines: [{
				text: e ?? "",
				color: this.palette.watermark,
				fontSize: Rn
			}]
		});
	}
	syncWheel() {
		this.features.wheelZoom !== (this.wheel !== null) && (this.wheel ? (this.wheel.detach(), this.wheel = null) : this.wheel = Fn(this.chart, {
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
		e && e.from < In && this.candles.length > 0 && this.events.onNeedMore?.(), this.reportLatestVisible(e), this.core.setRange(e);
	};
	onCrosshairMove = (e) => {
		this.crosshairHandlers.emit(e), this.showFutureTime(e);
		let t = R(e.time);
		e.sourceEvent && t !== null && this.events.onCrosshairTime?.(t), t === null || !e.point ? this.emitLatest() : this.events.onCrosshair?.({
			candle: Sn(this.candles, t),
			time: t
		});
	};
	showFutureTime({ point: e, logical: t }) {
		let n = this.candles.at(-1), r = Math.round(t ?? 0) - (this.candles.length - 1);
		if (!e || !n || r <= 0 || !this.display.crosshair) {
			this.core.setFuturePoint(null);
			return;
		}
		let i = M(n.time, r, this.timeframeSeconds, !1);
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
function Vn(e) {
	for (let [t, n] of [
		[1e9, "B"],
		[1e6, "M"],
		[1e3, "K"]
	]) if (Math.abs(e) >= t) return `${(e / t).toFixed(2)}${n}`;
	return e.toFixed(2);
}
function Hn(e) {
	return `${e >= 0 ? "+" : ""}${e.toFixed(2)}%`;
}
// src/react/ChartLegend.tsx
var Un = "-";
function $(e) {
	let t = e.value === void 0 ? Un : e.value.toFixed(e.digits);
	return /* @__PURE__ */ _("span", { children: [
		e.label,
		" ",
		/* @__PURE__ */ g("b", { children: t })
	] });
}
function Wn({ candle: e, precision: t, texts: n }) {
	let r = e ? e.close - e.open : 0, i = e?.open ? r / e.open * 100 : 0;
	return /* @__PURE__ */ _("div", {
		className: "legend__ohlc",
		"data-direction": r >= 0 ? "up" : "down",
		children: [
			/* @__PURE__ */ g($, {
				label: n.open,
				value: e?.open,
				digits: t
			}),
			/* @__PURE__ */ g($, {
				label: n.high,
				value: e?.high,
				digits: t
			}),
			/* @__PURE__ */ g($, {
				label: n.low,
				value: e?.low,
				digits: t
			}),
			/* @__PURE__ */ g($, {
				label: n.close,
				value: e?.close,
				digits: t
			}),
			/* @__PURE__ */ g("b", { children: e ? Hn(i) : Un }),
			/* @__PURE__ */ _("span", { children: [
				n.volume,
				" ",
				/* @__PURE__ */ g("b", { children: e ? Vn(e.volume) : Un })
			] })
		]
	});
}
function Gn(e) {
	return e.title === void 0 && e.instrument === void 0 ? null : /* @__PURE__ */ _("div", {
		className: "legend__title",
		children: [e.title !== void 0 && /* @__PURE__ */ g("strong", { children: e.title }), e.instrument !== void 0 && /* @__PURE__ */ _("span", {
			className: "legend__instrument",
			children: ["· ", e.instrument]
		})]
	});
}
function Kn(e) {
	let { collapsed: t } = e, n = t ? e.texts.expand : e.texts.collapse;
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
		let n = o.current, i = new Bn(t, {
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
function Zn(e) {
	let t = m(null), [n, r] = h(!1), i = Yn(t, e), { candles: a, legend: o } = e, s = a.at(-1) ?? null;
	return /* @__PURE__ */ _("div", {
		className: ["trade-chart-host", e.className].filter(Boolean).join(" "),
		children: [/* @__PURE__ */ g("div", {
			ref: t,
			className: "trade-chart-host__canvas"
		}), o !== !1 && /* @__PURE__ */ g(Kn, {
			info: i,
			last: s,
			precision: e.precision,
			texts: {
				...ce.legend,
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
var Qn = "0.0.1";
export { et as BarCountdownPrimitive, re as CHART_PALETTES, pt as CHART_TYPES, ft as CHART_TYPE_GROUPS, Kn as ChartLegend, se as DEFAULT_DISPLAY, On as DEFAULT_FEATURES, ce as DEFAULT_TEXTS, Be as FIGURE_SPACE, Ct as FUTURE_SHARE, tt as FutureTimeLabel, oe as HIGH_LOW_RANGES, it as HighLowLines, xt as MAX_WHEEL_STEP, St as MIN_VISIBLE_BARS, dt as PriceZoom, st as RoundPricesPrimitive, Wt as SessionBreaksPrimitive, ze as TimeLabels, Zn as TradeChart, Bn as TradeChartCore, Qn as VERSION, bt as WHEEL_ZOOM, yt as WHEEL_ZOOM_RATE, Bt as WeekendsPrimitive, qe as averageClose, Se as barEnd, xe as barStart, be as barsAfter, nt as barsInRange, Ye as candleUpdateKind, Gt as candlesKind, Nt as clampRight, L as closedBarsOf, y as colorWithOpacity, ae as contrastText, vt as createCrosshairBus, Pt as cursorLogical, Je as extrapolateTime, V as formatCountdown, w as formatDateTime, At as futureLimit, Ht as hasSessionBreaks, U as heikinAshi, _e as hidesWeekends, rt as highLow, mt as isChartType, G as isWeekend, H as labelTextColor, de as localDayStart, gt as logicalToX, te as mix, Ke as nextHeikinAshi, Ve as padPrice, ot as roundPrices, Ge as sameClosedBars, He as scaleFormat, Ut as sessionBreakIndexes, Fe as ticksKey, M as timeAfter, Pe as timeTicks, R as timeToSeconds, I as toLineWidth, T as toTime, Yn as useTradeChart, kt as wheelIntent, Ot as wheelPixels, Rt as withoutWeekends, _t as xToLogical, C as zoneOffsetSeconds, We as zoomPriceRange, Mt as zoomSpan };
