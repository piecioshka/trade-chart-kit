"use client";
import { AreaSeries as e, BarSeries as t, BaselineSeries as n, CandlestickSeries as r, CrosshairMode as i, HistogramSeries as a, LineSeries as o, LineStyle as s, LineType as c, PriceScaleMode as l, createChart as u, createSeriesMarkers as d, createTextWatermark as f } from "lightweight-charts";
import { i as p, n as m, r as h, t as g } from "./colors-Bs8PP5JJ.js";
import { Fragment as ee, jsx as _, jsxs as v } from "react/jsx-runtime";
import { useEffect as y, useRef as te, useState as ne } from "react";
// src/palette.ts
var b = (e) => [
	1,
	3,
	5
].map((t) => Number.parseInt(e.slice(t, t + 2), 16)), re = (e) => `#${e.map((e) => Math.round(e).toString(16).padStart(2, "0")).join("")}`;
function ie(e, t) {
	let n = t > 0 ? 255 : 0, r = Math.abs(t);
	return re(b(e).map((e) => e + (n - e) * r));
}
function ae(e, t) {
	let [n, r, i] = b(e);
	return `rgba(${n}, ${r}, ${i}, ${Math.max(0, Math.min(100, t)) / 100})`;
}
function x(e, t) {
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
	let [t = 0, n = 0, r = 0] = b(e).map((e) => {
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
}, S = {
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
}, C = 86400, w = (e) => String(e).padStart(2, "0"), de = /* @__PURE__ */ new Map();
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
function T(e, t) {
	let { year: n, month: r, day: i, hour: a, minute: o } = fe(e, t);
	return Date.UTC(n, r - 1, i, a, o) / 1e3;
}
function pe(e, t) {
	let n = Math.floor(e / 60) * 60;
	return T(n, t) - n;
}
function me(e, t) {
	let n = T(e, t), r = Math.floor(n / C) * C;
	return r - pe(r - pe(e, t), t);
}
function he(e) {
	let t = /* @__PURE__ */ new Map(), n = (t) => T(t, e) - t;
	return (r) => {
		let i = Math.floor(r / C) * C, a = t.get(i);
		if (a === void 0) {
			let e = n(i);
			a = e === n(i + C) ? e : null, t.set(i, a);
		}
		return a === null ? T(r, e) : r + a;
	};
}
function ge(e, t) {
	let { year: n, month: r, day: i } = fe(e, t);
	return `${n}-${w(r)}-${w(i)}`;
}
function E(e, t) {
	let { hour: n, minute: r } = fe(e, t);
	return `${ge(e, t)} ${w(n)}:${w(r)}`;
}
// src/render/dash.ts
function _e(e, t) {
	return e === "dashed" ? [t * 4, t * 3] : e === "dotted" ? [.01, t * 2.5] : [];
}
// src/time/time.ts
var D = (e) => e, O = 2629746, k = 86400, A = 7 * k, ve = 4 * k, j = 5 * k;
function M(e) {
	let t = e - ve, n = Math.floor(t / A);
	return n * j + Math.min(t - n * A, j);
}
var N = (e) => e >= 2629746 && e % 2629746 == 0, P = (e) => e <= k;
function ye(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return t.getUTCFullYear() * 12 - 23640 + t.getUTCMonth();
}
function F(e) {
	return Date.UTC(1970, e, 1) / 1e3;
}
function be(e) {
	let t = ye(e), n = F(t);
	return t + (e - n) / (F(t + 1) - n);
}
function I(e, t, n, r) {
	if (N(n)) {
		let r = be(e) + t * n / O, i = Math.floor(r), a = F(i);
		return a + (r - i) * (F(i + 1) - a);
	}
	if (!r) return e + t * n;
	let i = M(e) + t * n, a = Math.floor(i / j);
	return ve + a * A + (i - a * j);
}
function xe(e, t, n, r) {
	return N(n) ? (be(t) - be(e)) * O / n : (r ? M(t) - M(e) : t - e) / n;
}
function Se(e, t) {
	if (N(t)) {
		let n = t / O;
		return F(Math.floor(ye(e) / n) * n);
	}
	let n = t % A === 0 ? ve : 0;
	return Math.floor((e - n) / t) * t + n;
}
function Ce(e, t) {
	return N(t) ? F(ye(e) + t / O) : e + t;
}
// src/time/timeTicks.ts
var we = 60, Te = 3600, L = 24 * Te, R = 30 * L, Ee = 12 * R, De = 12, Oe = [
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
	].map((e) => e * L),
	...[
		1,
		2,
		4,
		6
	].map((e) => e * R),
	...[
		1,
		2,
		5,
		10
	].map((e) => e * Ee)
], z = {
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
	for (let t = 0; t < i - r / 2; t += r) a.push(e + t * L);
	return a;
}
function Me(e, t, n) {
	if (n < L) return Ae(e, t, n);
	let r = [], i = /* @__PURE__ */ new Date(e * 1e3), a = i.getUTCFullYear();
	for (let e = i.getUTCMonth();; e += 1) {
		let i = Date.UTC(a, e, 1) / 1e3;
		if (i > t) return r;
		n < R ? r.push(...je(i, e, a, n / L)) : (a * 12 + e) % (n / R) === 0 && r.push(i);
	}
}
function Ne(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return e % L === 0 ? t.getUTCDate() === 1 ? t.getUTCMonth() === 0 ? z.year : z.month : z.day : z.time;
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
	let u = (e) => t[e] ?? I(s, e - o, n, r), d = (e.to - e.from) * n * (r ? 1.4 : 1), f = ke(Math.max(n, d / Math.max(1, Math.min(De, e.fits)))), p = T(u(c), a), m = T(u(l), a), h = p - u(c), g = /* @__PURE__ */ new Map();
	return Me(p, m, f).forEach((t) => {
		if (t < p || t > m) return;
		let n = t - h, r = Pe(e, t - (T(n, a) - n)), o = Ne(t), s = g.get(r);
		if (r > l || s && s.rank >= o) return;
		let c = E(u(r), a), d = /* @__PURE__ */ new Date(t * 1e3), f = [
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
		let a = this.state.times.length - 1, o = t.timeToCoordinate(D(this.state.times[a] ?? 0));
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
function B(e) {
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
var V = (e) => typeof e == "number" ? e : null;
function Ye(e) {
	return e.length === 0 ? 0 : e.reduce((e, t) => e + t.close, 0) / e.length;
}
function Xe(e, t, n, r = !1) {
	let i = e.at(-1), a = e[0];
	return t === void 0 || !i || !a ? null : t < 0 ? a.time : I(i.time, Math.round(t - (e.length - 1)), n, r);
}
function Ze(e, t) {
	let n = e[0];
	return {
		tail: n !== void 0 && t[0]?.time === n.time && (t.length === e.length || t.length === e.length + 1),
		prepend: e.length > 0 && t.length > e.length && t.at(-1)?.time === e.at(-1)?.time
	};
}
// src/primitives/barCountdown.ts
var Qe = 60, H = 3600, $e = 24 * H, et = 5, tt = (e) => e.replace(/\d/g, "0"), U = (e) => String(e).padStart(2, "0");
function nt(e) {
	let t = Math.max(0, Math.floor(e));
	if (t >= $e) return `${Math.floor(t / $e)}d ${U(Math.floor(t % $e / H))}h`;
	let n = Math.floor(t / H), r = `${U(Math.floor(t % H / Qe))}:${U(t % Qe)}`;
	return n > 0 ? `${U(n)}:${r}` : r;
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
		let r = Ce(t.time, n) - Date.now() / 1e3;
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
		let t = e.timeToCoordinate(D(this.point.last));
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
var W = (e) => e;
function bt(e, t) {
	let n = e.logicalToCoordinate(W(t)), r = e.logicalToCoordinate(W(t + 1));
	return n === null || r === null ? null : r - n;
}
function xt(e, t) {
	let n = Math.floor(t), r = e.logicalToCoordinate(W(n)), i = bt(e, n);
	return r === null || i === null ? null : r + (t - n) * i;
}
function St(e, t) {
	let n = e.coordinateToLogical(t);
	if (n === null) return null;
	let r = e.logicalToCoordinate(W(n)), i = bt(e, n);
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
function G(e) {
	let t = (Math.floor(e / Bt) + Vt) % 7;
	return t === 0 || t === 6;
}
function Ht(e, t, n) {
	if (!P(t)) return [];
	let r = t < Bt ? he(n) : (e) => e, i = [];
	return e.forEach((e, t) => {
		if (!G(r(e))) return;
		let n = i.at(-1);
		n && n[1] === t - 1 ? n[1] = t : i.push([t, t]);
	}), i;
}
function Ut(e, t) {
	return P(t) ? e.filter((e) => !G(e.time)) : e;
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
		let r = n.options().barSpacing / 2, i = (e) => e === void 0 ? null : n.timeToCoordinate(D(e));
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
		return n !== void 0 && o(n) !== o(e) && !(r && G(e)) ? [t] : [];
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
			let a = n.timeToCoordinate(D(r)), o = n.timeToCoordinate(D(i));
			if (a === null || o === null) return;
			let s = (a + o) / 2;
			e.beginPath(), e.moveTo(Math.round(s) + .5, 0), e.lineTo(Math.round(s) + .5, t), e.stroke();
		}));
	}
};
// src/alerts/alertsFeature.ts
function Xt(e) {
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
function Zt(e, t) {
	return t.alertLines ? e.map(({ id: e, price: t }) => ({
		id: e,
		price: t
	})) : [];
}
var Qt = class {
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
		let t = (this.options.createPlugin ?? $t)(this.pluginOptions());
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
		e.setInputEnabled(n.alertInput), !n.alertInput && this.held && !this.heldReleased && (this.heldReleased = !0, this.options.extensions.releaseInput()), e.setColors(Xt(t)), e.setLineStyle(n.alertLineWidth, _e(n.alertLineDash, n.alertLineWidth)), e.setAlerts(Zt(this.alerts, n));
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
}, $t = (e) => new h(e);
// src/core/candleUpdates.ts
function en(e, t) {
	let { tail: n, prepend: r } = Ze(e, t);
	return n ? t.length === e.length ? "tick" : "append" : r ? "prepend" : "reset";
}
// src/core/priceSeries.ts
var K = {
	solid: s.Solid,
	dashed: s.Dashed,
	dotted: s.Dotted
}, tn = /* @__PURE__ */ new Set([
	"line",
	"step",
	"lineMarkers",
	"area",
	"baseline"
]), nn = (e) => e === "candles" || e === "hollow" || e === "footprint", q = (e) => ({
	time: D(e.time),
	open: e.open,
	high: e.high,
	low: e.low,
	close: e.close
}), J = (e, t) => ({
	time: D(e.time),
	value: e.volume,
	color: e.close >= e.open ? t.volumeUp : t.volumeDown
});
function rn(e, t, n) {
	let r = {
		time: D(e.time),
		value: e.close
	};
	if (t !== "columns") return r;
	let i = e.close >= e.open ? n.up : n.down;
	return {
		...r,
		color: x(i, 60)
	};
}
function an(e, t, n) {
	return e === "heikinAshi" ? yt(t).map(q) : e === "bars" ? t.map(q) : t.map((t) => rn(t, e, n));
}
var on = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t,
	borderUpColor: e,
	borderDownColor: t,
	wickUpColor: e,
	wickDownColor: t
}), sn = ({ up: e, down: t }) => ({
	topLineColor: e,
	topFillColor1: x(e, 28),
	topFillColor2: x(e, 4),
	bottomLineColor: t,
	bottomFillColor1: x(t, 4),
	bottomFillColor2: x(t, 28)
}), cn = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t
}), ln = ({ line: e }) => ({
	lineColor: e,
	topColor: x(e, 28),
	bottomColor: x(e, 2)
}), un = ({ line: e }) => ({ color: e });
function Y(e, t) {
	return (n, r) => n.addSeries(o, {
		...un(r),
		lineType: e,
		pointMarkersVisible: t
	}, 0);
}
var dn = {
	bars: (e, n) => e.addSeries(t, {
		...cn(n),
		thinBars: !1
	}, 0),
	heikinAshi: (e, t) => e.addSeries(r, on(t), 0),
	area: (t, n) => t.addSeries(e, ln(n), 0),
	baseline: (e, t, r) => e.addSeries(n, {
		baseValue: {
			type: "price",
			price: Ye(r)
		},
		...sn(t)
	}, 0),
	columns: (e) => e.addSeries(a, {}, 0),
	line: Y(c.Simple, !1),
	lineMarkers: Y(c.Simple, !0),
	step: Y(c.WithSteps, !1)
};
function fn(e, t, n, r) {
	return (dn[t] ?? Y(c.Simple, !1))(e, n, r);
}
var pn = {
	bars: cn,
	heikinAshi: on,
	area: ln,
	baseline: sn,
	columns: () => ({})
};
function mn(e, t, n, r) {
	let i = (pn[t] ?? un)(n);
	e.applyOptions(i), t === "columns" && e.setData(an(t, r, n));
}
var hn = class {
	bars = Ke([]);
	previous;
	next(e, t) {
		let n = Ke(e);
		return qe(n, this.bars) || (this.bars = n, this.previous = yt(e.slice(0, -1)).at(-1)), Je(this.previous, t);
	}
};
function gn(e, t, n, r, i) {
	let a = n.at(-1);
	a && (t === "heikinAshi" ? e.update(q(i.next(n, a))) : t === "bars" ? e.update(q(a)) : e.update(rn(a, t, r)));
}
function _n(e, t, n, r = !0) {
	let i = !nn(e) || !r, a = e === "hollow" || t.hollow, o = (e) => i ? "transparent" : e;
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
function vn(e, t) {
	return {
		priceLineVisible: e.lastPriceLine,
		priceLineWidth: B(e.lastPriceLineWidth),
		priceLineStyle: K[e.lastPriceLineDash],
		lastValueVisible: e.lastPriceLabel,
		priceLineColor: t
	};
}
function yn(e, t) {
	return tn.has(e) ? {
		lineWidth: B(t.lineChartWidth),
		lineStyle: K[t.lineChartDash]
	} : {};
}
// src/core/corePrimitives.ts
var bn = (e, t) => x(e.weekend, t.weekendOpacity), xn = (e, t) => !e && P(t);
function Sn({ candles: e, timeframeSeconds: t, timeZone: n, skipWeekends: r }) {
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
var Cn = class {
	series;
	weekends = new Gt();
	sessionBreaks = new Yt();
	timeLabels = new Be();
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
		let { labels: t, breaks: n, shaded: r } = Sn(e);
		this.timeLabels.update(t), this.countdown.update({ barSeconds: e.timeframeSeconds }), this.sessionBreaks.setBreaks(n.times, n.barSeconds, n.timeZone, n.skipWeekends), this.weekends.setTimes(r, e.timeframeSeconds, e.timeZone);
	}
	setRange(e) {
		this.highLow.setRange(e);
	}
	setFuturePoint(e) {
		this.futureTime.setPoint(e);
	}
	applyPalette(e, t, n) {
		this.sessionBreaks.update({ color: e.sessionBreak }), this.futureTime.setBackground(e.crosshairLabel), this.timeLabels.update({ gridColor: e.grid }), this.weekends.update({ color: bn(e, n) }), this.highLow.setColor(n.highLowColor ?? e.highLow), this.countdown.update({
			up: t.up,
			down: t.down,
			fixed: e.lastPriceLine
		});
	}
	applyDisplay(e, t) {
		this.highLow.setMode(e.highLowRange), this.highLow.setLine(B(e.highLowWidth), K[e.highLowDash]), this.highLow.setColor(e.highLowColor ?? t.highLow), this.weekends.update({
			visible: e.weekends,
			color: bn(t, e)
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
function wn(e) {
	return [...e].sort((e, t) => e.time - t.time).map((e) => ({
		...e,
		time: D(e.time)
	}));
}
// src/core/chartOptions.ts
var Tn = 86400, En = {
	normal: l.Normal,
	log: l.Logarithmic,
	percent: l.Percentage
}, X = 1.5;
function Dn(e) {
	let t = {
		width: B(e.crosshairWidth),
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
			mode: e.crosshairMagnet ? i.Magnet : i.Normal,
			vertLine: t,
			horzLine: t
		}
	};
}
function On(e) {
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
var kn = (e, t) => (/* @__PURE__ */ new Date(T(e, t) * 1e3)).getUTCDay();
function An(e, t) {
	let { weekdays: n, timeZone: r, timeframeSeconds: i } = t;
	return `${n[kn(e, r)] ?? ""} ${(i < Tn ? E : ge)(e, r)}`.trim();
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
}, jn = class {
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
function Mn(e) {
	let t = !1;
	return () => {
		t || (t = !0, e());
	};
}
// src/core/coreChart.ts
var Nn = () => ({
	down: new Z(),
	move: new Z(),
	up: new Z(),
	click: new Z(),
	dblclick: new Z()
});
function Pn(e, t) {
	let n = 0, r = e.length - 1, i = -1;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2);
		(e[a]?.time ?? 0) <= t ? (i = a, n = a + 1) : r = a - 1;
	}
	return i;
}
function Fn(e, t) {
	let n = e[Pn(e, t)];
	return n?.time === t ? n : null;
}
function In(e, t) {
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
function Ln(e, t = {}) {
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
function Rn(e) {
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
		zn(r, "pointerup", u),
		zn(r, "pointercancel", s),
		...i ? [Bn(i, "blur", s)] : [],
		Q(t, "pointermove", (e) => c("move", e)),
		Q(t, "pointerleave", () => e.pointerLeft()),
		Q(t, "click", (e) => c("click", e)),
		Q(t, "dblclick", (e) => c("dblclick", e)),
		zn(r, "keydown", f),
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
function zn(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
function Bn(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
// src/core/priceLayer.ts
var Vn = class {
	chart;
	look;
	onSeriesChange;
	candleSeries;
	typeSeries = null;
	volume = null;
	primitives = new jn();
	roundPrices = new dt();
	roundPricesAttached = !1;
	heikinAshiTail = new hn();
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
		this.candleSeries.setData(e.map(q)), this.typeSeries?.setData(an(t, e, this.colors())), this.volume?.setData(e.map((e) => J(e, n)));
	}
	updateTail() {
		let { candles: e, chartType: t, palette: n } = this.look(), r = e.at(-1);
		r && (this.candleSeries.update(q(r)), this.volume?.update(J(r, n)), this.typeSeries && gn(this.typeSeries, t, e, this.colors(), this.heikinAshiTail));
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
		this.candleSeries.applyOptions(_n(e, t, this.colors(), r));
		let i = vn(t, n.lastPriceLine);
		this.candleSeries.applyOptions(this.typeSeries || !r ? {
			priceLineVisible: !1,
			lastValueVisible: !1
		} : i), this.typeSeries?.applyOptions({
			...i,
			...yn(e, t),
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
		this.typeSeries && mn(this.typeSeries, t, this.colors(), e), this.repaintVolume(), this.applyLook();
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
		return this.roundPricesAttached ? this.roundPrices.format(e) : Ue(e);
	}
	createTypeSeries() {
		let { candles: e, chartType: t } = this.look();
		if (nn(t)) return null;
		let n = fn(this.chart, t, this.colors(), e);
		return n.applyOptions({ priceFormat: this.priceFormat() }), n.setData(an(t, e, this.colors())), n;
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
}, Hn = {
	volume: !0,
	wheelZoom: !0,
	highLow: !0,
	barCountdown: !0,
	roundPrices: !0,
	watermark: null,
	priceAlerts: !1
}, Un = {
	mouseWheel: !1,
	pinch: !0,
	axisPressedMouseMove: !0,
	axisDoubleClickReset: !0
}, Wn = .8, Gn = (e) => ({
	from: e.from - .5,
	to: e.to + .5
}), Kn = (e) => ({
	from: e.from + .5,
	to: e.to - .5
});
function qn(e, { clientX: t, clientY: n }) {
	let r = e.panes().findIndex((e) => {
		let t = e.getHTMLElement()?.getBoundingClientRect();
		return t !== void 0 && n >= t.top && n < t.bottom;
	});
	if (r < 0) return null;
	let i = e.priceScale("right", r);
	return t < e.chartElement().getBoundingClientRect().right - i.width() ? null : i;
}
function Jn(e, t, n) {
	let r = qn(e, n);
	if (!r) return !1;
	let i = Math.max(-100, Math.min(100, n.deltaY));
	return i !== 0 && t.zoom(r, Math.exp(i * Tt)), !0;
}
function Yn(e, t) {
	let n = e.chartElement(), r = e.timeScale(), i = new ht();
	e.applyOptions({
		handleScale: Un,
		timeScale: { fixRightEdge: !1 }
	});
	let a = () => Ft(t.lastIndex(), t.rightOffset()), o = null, s = () => o ?? r.getVisibleLogicalRange(), c = (e) => {
		let t = Kn(e);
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
		let n = Nt(e.deltaY, e.deltaMode) * Wn / r.options().barSpacing;
		c(Rt({
			from: t.from + n,
			to: t.to + n
		}, a()));
	}, d = (e) => {
		let n = Pt(e);
		if (n === "pan" && e.deltaX !== 0) return !1;
		let r = s(), i = t.lastIndex();
		if (r === null || i < 0 || e.deltaY === 0) return !1;
		let o = Gn(r);
		if (n === "pan") return u(e, o), !0;
		let d = n === "zoom-cursor" ? l(e.clientX, o) ?? i : i, f = Nt(e.deltaY, e.deltaMode);
		return c(Lt(o, d, f, {
			min: -.5,
			maxRight: a()
		})), !0;
	}, f = (t) => !Jn(e, i, t) && !d(t) ? !1 : (t.preventDefault(), t.stopPropagation(), !0), p = (e) => {
		if (e === null || o !== null || t.lastIndex() < 0) return;
		let n = Gn(e), r = Rt(n, a());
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
var Xn = 30, Zn = 3, Qn = 56, $n = "trade-chart", er = class {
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
	pointerHandlers = Nn();
	keyHandlers = new Z();
	wheelHandlers = new Z();
	candleHandlers = new Z();
	crosshairHandlers = new Z();
	seriesHandlers = new Z();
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
		}, this.texts = Ln(S, t.texts), this.timeZone = t.timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone, this.timeframeSeconds = t.timeframeSeconds, this.precision = t.precision, this.chartType = t.chartType ?? "candles", this.features = {
			...Hn,
			...t.features
		}, this.chart = In(e, this.display.marginRight), this.layer = new Vn(this.chart, () => this.priceLook(), (e) => this.seriesHandlers.emit(e)), this.core = new Cn(this.layer.candleSeries), this.markers = d(this.layer.candleSeries, [], { autoScale: !1 }), this.watermark = this.createWatermark(), [this.extensions, this.alerts] = this.createWiring(), this.setUp();
	}
	setCandles(e) {
		let t = this.candles, n = en(t, e);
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
		this.texts = Ln(this.texts, e), this.applyTexts();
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
		this.markers.setMarkers(wn(e));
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
			lineStyle: K[e.dash ?? "dashed"],
			lineWidth: B(e.width ?? 1),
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
		let n = Math.max(0, Pn(this.candles, e)), r = this.chart.timeScale().getVisibleLogicalRange(), i = r ? (r.to - r.from) / 2 : 50;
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
		let t = e === null ? void 0 : this.candles[Pn(this.candles, e)];
		t ? this.chart.setCrosshairPosition(t.close, D(t.time), this.layer.candleSeries) : this.chart.clearCrosshairPosition();
	}
	formatCrosshairTime(e, t = this.labelContext()) {
		return An(e, t);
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
				E(e.time, this.timeZone),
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
		].forEach((e) => e.clear()), this.chart.remove(), this.container.classList.remove($n));
	}
	setUp() {
		this.container.classList.add($n), this.input = this.listen(), this.core.attach(this.chart), this.layer.sync(), this.applyPalette(), this.applyDisplay(), this.alerts.sync(this.features.priceAlerts), this.layer.rebuild(), this.applyTexts(), this.setTimeframe(this.timeframeSeconds), this.setTimeZone(this.timeZone), this.syncWheel(), this.chart.subscribeCrosshairMove(this.onCrosshairMove), this.chart.timeScale().subscribeVisibleLogicalRangeChange(this.onRange);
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
		return new Qt({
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
		return Rn({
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
		let t = !this.wheel || Un;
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
		return t.setStretchFactor(e), this.chart.panes()[0]?.setStretchFactor(Zn), this.core.addGrid(this.chart), {
			index: t.paneIndex(),
			remove: Mn(() => {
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
		return V(t.coordinateToTime(e) ?? void 0) ?? Xe(this.candles, t.coordinateToLogical(e) ?? void 0, this.timeframeSeconds, this.skipsWeekends());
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
		return xn(this.display.offSessionBars, this.timeframeSeconds);
	}
	applyPalette() {
		let e = this.palette;
		this.chart.applyOptions(On(e)), this.core.applyPalette(e, this.layer.colors(), this.display), this.layer.repaint(), this.renderWatermark();
	}
	applyDisplay() {
		let e = this.display;
		this.chart.applyOptions(Dn(e)), this.core.applyDisplay(e, this.palette), this.applyScales(e), this.applyExtras(), this.layer.applyLook(), this.renderWatermark();
	}
	applyScales(e) {
		let t = this.chart.priceScale("right"), n = En[e.scaleMode];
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
		this.chart.applyOptions({ localization: { timeFormatter: (t) => this.formatCrosshairTime(V(t) ?? 0, e) } });
	}
	renderWatermark() {
		let e = this.features.watermark;
		this.watermark.applyOptions({
			visible: this.display.watermark && e !== null,
			lines: [{
				text: e ?? "",
				color: this.palette.watermark,
				fontSize: Qn
			}]
		});
	}
	syncWheel() {
		this.features.wheelZoom !== (this.wheel !== null) && (this.wheel ? (this.wheel.detach(), this.wheel = null) : this.wheel = Yn(this.chart, {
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
		e && e.from < Xn && this.candles.length > 0 && this.events.onNeedMore?.(), this.reportLatestVisible(e), this.core.setRange(e);
	};
	onCrosshairMove = (e) => {
		this.crosshairHandlers.emit(e), this.showFutureTime(e);
		let t = V(e.time);
		e.sourceEvent && t !== null && this.events.onCrosshairTime?.(t), t === null || !e.point ? this.emitLatest() : this.events.onCrosshair?.({
			candle: Fn(this.candles, t),
			time: t
		});
	};
	showFutureTime({ point: e, logical: t }) {
		let n = this.candles.at(-1), r = Math.round(t ?? 0) - (this.candles.length - 1);
		if (!e || !n || r <= 0 || !this.display.crosshair) {
			this.core.setFuturePoint(null);
			return;
		}
		let i = I(n.time, r, this.timeframeSeconds, this.skipsWeekends());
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
function tr(e) {
	for (let [t, n] of [
		[1e9, "B"],
		[1e6, "M"],
		[1e3, "K"]
	]) if (Math.abs(e) >= t) return `${(e / t).toFixed(2)}${n}`;
	return e.toFixed(2);
}
function nr(e) {
	return `${e >= 0 ? "+" : ""}${e.toFixed(2)}%`;
}
// src/react/ChartLegend.tsx
var rr = "-";
function $(e) {
	let t = e.value === void 0 ? rr : e.value.toFixed(e.digits);
	return /* @__PURE__ */ v("span", { children: [
		e.label,
		" ",
		/* @__PURE__ */ _("b", { children: t })
	] });
}
function ir({ candle: e, precision: t, texts: n, parts: r }) {
	let i = e ? e.close - e.open : 0, a = e?.open ? i / e.open * 100 : 0;
	return /* @__PURE__ */ v("div", {
		className: "legend__ohlc",
		"data-direction": i >= 0 ? "up" : "down",
		children: [
			r.ohlc && /* @__PURE__ */ v(ee, { children: [
				/* @__PURE__ */ _($, {
					label: n.open,
					value: e?.open,
					digits: t
				}),
				/* @__PURE__ */ _($, {
					label: n.high,
					value: e?.high,
					digits: t
				}),
				/* @__PURE__ */ _($, {
					label: n.low,
					value: e?.low,
					digits: t
				}),
				/* @__PURE__ */ _($, {
					label: n.close,
					value: e?.close,
					digits: t
				})
			] }),
			r.change && /* @__PURE__ */ _("b", { children: e ? nr(a) : rr }),
			r.volume && /* @__PURE__ */ v("span", { children: [
				n.volume,
				" ",
				/* @__PURE__ */ _("b", { children: e ? tr(e.volume) : rr })
			] })
		]
	});
}
var ar = {
	ohlc: !0,
	change: !0,
	volume: !0
};
function or(e) {
	let t = {
		...ar,
		...e.parts
	};
	return !e.candle || !(t.ohlc || t.change || t.volume) ? null : /* @__PURE__ */ _(ir, {
		candle: e.candle,
		precision: e.precision,
		texts: e.texts,
		parts: t
	});
}
function sr(e) {
	return e.title === void 0 && e.instrument === void 0 ? null : /* @__PURE__ */ v("div", {
		className: "legend__title",
		children: [e.title !== void 0 && /* @__PURE__ */ _("strong", { children: e.title }), e.instrument !== void 0 && /* @__PURE__ */ v("span", {
			className: "legend__instrument",
			children: ["· ", e.instrument]
		})]
	});
}
function cr(e) {
	let { collapsed: t } = e, n = t ? e.texts.expand : e.texts.collapse;
	return /* @__PURE__ */ _("div", {
		className: "legend",
		children: /* @__PURE__ */ v("div", {
			className: "legend__head",
			children: [
				/* @__PURE__ */ _(sr, {
					title: e.title,
					instrument: e.instrument
				}),
				!t && /* @__PURE__ */ _(ir, {
					candle: e.info.candle ?? e.last,
					precision: e.precision,
					texts: e.texts,
					parts: ar
				}),
				/* @__PURE__ */ _("button", {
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
var lr = {
	candle: null,
	time: null
};
function ur(e) {
	return e === void 0 || e === "dark" ? oe.dark : e === "light" ? oe.light : e;
}
function dr(e, t) {
	let [n, r] = ne(lr), [i, a] = ne(null), o = te(t);
	return o.current = t, y(() => {
		let t = e.current;
		if (!t) return;
		let n = o.current, i = new er(t, {
			palette: ur(n.theme),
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
	}, [e]), fr(i, t), n;
}
function fr(e, t) {
	y(() => e?.setPalette(ur(t.theme)), [e, t.theme]), y(() => {
		t.timeZone !== void 0 && e?.setTimeZone(t.timeZone);
	}, [e, t.timeZone]), y(() => e?.setTimeframe(t.timeframe), [e, t.timeframe]), y(() => e?.setPrecision(t.precision), [e, t.precision]), y(() => {
		t.chartType !== void 0 && e?.setChartType(t.chartType);
	}, [e, t.chartType]), y(() => {
		t.display && e?.setDisplay(t.display);
	}, [e, t.display]), y(() => {
		t.texts && e?.setTexts(t.texts);
	}, [e, t.texts]), y(() => {
		t.features && e?.setFeatures(t.features);
	}, [e, t.features]), y(() => e?.setMarkers(t.markers ?? []), [e, t.markers]), y(() => e?.setPriceLines(t.priceLines ?? []), [e, t.priceLines]), y(() => e?.setAlerts(t.alerts ?? []), [e, t.alerts]), y(() => e?.setSelectedAlert(t.selectedAlertId ?? null), [e, t.selectedAlertId]), y(() => e?.setPriceVisible(t.priceVisible ?? !0), [e, t.priceVisible]), y(() => e?.setCandles(t.candles), [e, t.candles]);
}
// src/react/TradeChart.tsx
function pr(e) {
	let t = te(null), [n, r] = ne(!1), i = dr(t, e), { candles: a, legend: o } = e, s = a.at(-1) ?? null;
	return /* @__PURE__ */ v("div", {
		className: ["trade-chart-host", e.className].filter(Boolean).join(" "),
		children: [/* @__PURE__ */ _("div", {
			ref: t,
			className: "trade-chart-host__canvas"
		}), o !== !1 && /* @__PURE__ */ _(cr, {
			info: i,
			last: s,
			precision: e.precision,
			texts: {
				...S.legend,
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
var mr = "0.0.8";
export { it as BarCountdownPrimitive, oe as CHART_PALETTES, _t as CHART_TYPES, gt as CHART_TYPE_GROUPS, cr as ChartLegend, g as DARK_ALERT_COLORS, ue as DEFAULT_DISPLAY, Hn as DEFAULT_FEATURES, S as DEFAULT_TEXTS, Ve as FIGURE_SPACE, Ot as FUTURE_SHARE, at as FutureTimeLabel, le as HIGH_LOW_RANGES, ct as HighLowLines, m as LIGHT_ALERT_COLORS, or as LegendValues, Et as MAX_WHEEL_STEP, Dt as MIN_VISIBLE_BARS, ht as PriceZoom, dt as RoundPricesPrimitive, Yt as SessionBreaksPrimitive, Be as TimeLabels, pr as TradeChart, er as TradeChartCore, h as UserPriceAlerts, mr as VERSION, Tt as WHEEL_ZOOM, wt as WHEEL_ZOOM_RATE, Gt as WeekendsPrimitive, Ye as averageClose, Ce as barEnd, Se as barStart, xe as barsAfter, ot as barsInRange, Ze as candleUpdateKind, en as candlesKind, Rt as clampRight, Ke as closedBarsOf, x as colorWithOpacity, ce as contrastText, Ct as createCrosshairBus, zt as cursorLogical, Xe as extrapolateTime, nt as formatCountdown, E as formatDateTime, Ft as futureLimit, qt as hasSessionBreaks, yt as heikinAshi, P as hidesWeekends, st as highLow, vt as isChartType, G as isWeekend, rt as labelTextColor, me as localDayStart, xt as logicalToX, ie as mix, Je as nextHeikinAshi, He as padPrice, ut as roundPrices, qe as sameClosedBars, Ue as scaleFormat, Jt as sessionBreakIndexes, Ie as ticksKey, I as timeAfter, Fe as timeTicks, V as timeToSeconds, B as toLineWidth, D as toTime, dr as useTradeChart, Pt as wheelIntent, Nt as wheelPixels, Ut as withoutWeekends, St as xToLogical, pe as zoneOffsetSeconds, Ge as zoomPriceRange, Lt as zoomSpan };
