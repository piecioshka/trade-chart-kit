"use client";
import { AreaSeries as e, BarSeries as t, BaselineSeries as n, CandlestickSeries as r, CrosshairMode as i, HistogramSeries as a, LineSeries as o, LineStyle as s, LineType as c, PriceScaleMode as l, createChart as u, createSeriesMarkers as d, createTextWatermark as f } from "lightweight-charts";
import { i as p, n as m, r as h, t as ee } from "./colors-C0xo9Br_.js";
import { Fragment as te, jsx as g, jsxs as _ } from "react/jsx-runtime";
import { useEffect as v, useId as ne, useRef as re, useState as y } from "react";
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
function b(e, t) {
	let [n, r, i] = ie(e);
	return `rgba(${n}, ${r}, ${i}, ${Math.max(0, Math.min(100, t)) / 100})`;
}
function x(e, t) {
	let n = /^rgba?\(\s*(\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\s*\)$/.exec(e);
	if (!n) return b(e, t);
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
function S(e) {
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
	alertInput: !0,
	drawingMagnet: !1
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
}, C = (e) => e, w = 86400, T = (e) => String(e).padStart(2, "0"), fe = /* @__PURE__ */ new Map();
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
function E(e, t) {
	let { year: n, month: r, day: i, hour: a, minute: o } = pe(e, t);
	return Date.UTC(n, r - 1, i, a, o) / 1e3;
}
function me(e, t) {
	let n = Math.floor(e / 60) * 60;
	return E(n, t) - n;
}
function he(e, t) {
	let n = E(e, t), r = Math.floor(n / w) * w;
	return r - me(r - me(e, t), t);
}
function ge(e) {
	let t = /* @__PURE__ */ new Map(), n = (t) => E(t, e) - t;
	return (r) => {
		let i = Math.floor(r / w) * w, a = t.get(i);
		if (a === void 0) {
			let e = n(i);
			a = e === n(i + 86400) ? e : null, t.set(i, a);
		}
		return a === null ? E(r, e) : r + a;
	};
}
function _e(e, t) {
	let { year: n, month: r, day: i } = pe(e, t);
	return `${n}-${T(r)}-${T(i)}`;
}
function ve(e, t) {
	let { hour: n, minute: r } = pe(e, t);
	return `${_e(e, t)} ${T(n)}:${T(r)}`;
}
// src/render/dash.ts
function ye(e, t) {
	return e === "dashed" ? [t * 6, t * 6] : e === "dotted" ? [t, t * 4] : [];
}
function be(e, t, n) {
	e.setLineDash(ye(t, n)), e.lineCap = t === "solid" ? "round" : "butt";
}
// src/time/timeframes.ts
var xe = 2629746, Se = 7 * w, Ce = 4 * w, we = 5 * w;
function Te(e) {
	let t = e - Ce, n = Math.floor(t / Se);
	return n * we + Math.min(t - n * Se, we);
}
var Ee = (e) => e >= 2629746 && e % 2629746 == 0, De = (e) => e <= w;
function Oe(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return t.getUTCFullYear() * 12 - 23640 + t.getUTCMonth();
}
function D(e) {
	return Date.UTC(1970, e, 1) / 1e3;
}
function ke(e) {
	let t = Oe(e), n = D(t);
	return t + (e - n) / (D(t + 1) - n);
}
function O(e, t, n, r) {
	if (Ee(n)) {
		let r = ke(e) + t * n / xe, i = Math.floor(r), a = D(i);
		return a + (r - i) * (D(i + 1) - a);
	}
	if (!r) return e + t * n;
	let i = Te(e) + t * n, a = Math.floor(i / we);
	return Ce + a * Se + (i - a * we);
}
function Ae(e, t, n, r) {
	return Ee(n) ? (ke(t) - ke(e)) * xe / n : (r ? Te(t) - Te(e) : t - e) / n;
}
function je(e, t) {
	if (Ee(t)) {
		let n = t / xe;
		return D(Math.floor(Oe(e) / n) * n);
	}
	let n = t % Se === 0 ? Ce : 0;
	return Math.floor((e - n) / t) * t + n;
}
function Me(e, t) {
	return Ee(t) ? D(Oe(e) + t / xe) : e + t;
}
// src/time/timeTicks.ts
var Ne = 60, Pe = 3600, k = 30 * w, Fe = 12 * k, Ie = 12, Le = [
	...[
		1,
		2,
		5,
		10,
		15,
		30
	].map((e) => e * Ne),
	...[
		1,
		2,
		3,
		4,
		6,
		12
	].map((e) => e * Pe),
	...[
		1,
		2,
		5,
		7,
		14
	].map((e) => e * w),
	...[
		1,
		2,
		4,
		6
	].map((e) => e * k),
	...[
		1,
		2,
		5,
		10
	].map((e) => e * Fe)
], A = {
	time: 0,
	day: 1,
	month: 2,
	year: 3
};
function Re(e) {
	let t = (t) => Math.abs(Math.log(t / e));
	return Le.reduce((e, n) => t(n) < t(e) ? n : e);
}
function ze(e, t, n) {
	let r = [];
	for (let i = Math.ceil(e / n) * n; i <= t; i += n) r.push(i);
	return r;
}
function Be(e, t, n, r) {
	let i = new Date(Date.UTC(n, t + 1, 0)).getUTCDate(), a = [];
	for (let t = 0; t < i - r / 2; t += r) a.push(e + t * w);
	return a;
}
function Ve(e, t, n) {
	if (n < 86400) return ze(e, t, n);
	let r = [], i = /* @__PURE__ */ new Date(e * 1e3), a = i.getUTCFullYear();
	for (let e = i.getUTCMonth();; e += 1) {
		let i = Date.UTC(a, e, 1) / 1e3;
		if (i > t) return r;
		n < k ? r.push(...Be(i, e, a, n / w)) : (a * 12 + e) % (n / k) === 0 && r.push(i);
	}
}
function He(e) {
	let t = /* @__PURE__ */ new Date(e * 1e3);
	return e % 86400 == 0 ? t.getUTCDate() === 1 ? t.getUTCMonth() === 0 ? A.year : A.month : A.day : A.time;
}
function Ue({ times: e, barSeconds: t, skipWeekends: n }, r) {
	let i = e.length - 1, a = e[i] ?? 0;
	if (r > a) return i + Math.ceil(Ae(a, r, t, n));
	let o = 0, s = i;
	for (; o < s;) {
		let t = Math.floor((o + s) / 2);
		(e[t] ?? 0) < r ? o = t + 1 : s = t;
	}
	return o;
}
function We(e) {
	let { times: t, barSeconds: n, skipWeekends: r, months: i, timeZone: a } = e, o = t.length - 1, s = t[o], c = Math.max(0, Math.ceil(e.from)), l = Math.floor(e.to);
	if (s === void 0 || l < c) return [];
	let u = (e) => t[e] ?? O(s, e - o, n, r), d = (e.to - e.from) * n * (r ? 1.4 : 1), f = Re(Math.max(n, d / Math.max(1, Math.min(Ie, e.fits)))), p = E(u(c), a), m = E(u(l), a), h = p - u(c), ee = /* @__PURE__ */ new Map();
	return Ve(p, m, f).forEach((t) => {
		if (t < p || t > m) return;
		let n = t - h, r = Ue(e, t - (E(n, a) - n)), o = He(t), s = ee.get(r);
		if (r > l || s && s.rank >= o) return;
		let c = ve(u(r), a), d = /* @__PURE__ */ new Date(t * 1e3), f = [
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
var Ge = (e) => [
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
].join(), Ke = 60, qe = 8, Je = 6, Ye = class {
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
			fits: Math.floor(e / Ke)
		}, i = Ge(r);
		i !== this.key && (this.key = i, this.ticks = We(r));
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
			l < 0 || u > t || c.some((e) => l < e.right + qe && u > e.left - qe) || (c.push({
				left: l,
				right: u
			}), e.fillText(a.text, n, Je + r / 4 + r / 2));
		});
	}
	drawGrid(e, t, n) {
		let { grid: r, gridColor: i } = this.state;
		r.visible && (e.strokeStyle = i, e.lineWidth = 1, e.setLineDash(ye(r.dash, 1)), e.beginPath(), this.visible(t).forEach(({ x: t }) => {
			e.moveTo(Math.round(t) + .5, 0), e.lineTo(Math.round(t) + .5, n);
		}), e.stroke(), e.setLineDash([]));
	}
}, Xe = " ", Ze = (e, t) => ` ${e.toFixed(t)} `;
function Qe(e) {
	return {
		type: "custom",
		minMove: 10 ** -e,
		formatter: (t) => Ze(t, e)
	};
}
var $e = 1e4;
function et({ from: e, to: t }, n, r) {
	if (!r) {
		let r = (e + t) / 2, i = (t - e) / 2 * n;
		return {
			from: r - i,
			to: r + i
		};
	}
	let i = Math.max(e, t / $e), a = Math.sqrt(i * t), o = Math.min(Math.sqrt(t / i) ** n, Math.sqrt($e));
	return {
		from: a / o,
		to: a * o
	};
}
function j(e) {
	return e <= 1 ? 1 : e === 2 ? 2 : e === 3 ? 3 : 4;
}
var M = (e) => ({
	length: e.length,
	first: e.length > 1 ? e[0] : void 0,
	last: e.at(-2)
}), tt = (e, t) => e.length === t.length && e.first === t.first && e.last === t.last;
function nt(e, t) {
	let n = (t.open + t.high + t.low + t.close) / 4, r = e ? (e.open + e.close) / 2 : (t.open + t.close) / 2;
	return {
		...t,
		open: r,
		close: n,
		high: Math.max(t.high, r, n),
		low: Math.min(t.low, r, n)
	};
}
var N = (e) => typeof e == "number" ? e : null;
function rt(e) {
	return e.length === 0 ? 0 : e.reduce((e, t) => e + t.close, 0) / e.length;
}
function it(e, t, n, r = !1) {
	let i = e.at(-1), a = e[0];
	return t === void 0 || !i || !a ? null : t < 0 ? a.time : O(i.time, Math.round(t - (e.length - 1)), n, r);
}
function at(e, t) {
	let n = e[0];
	return {
		tail: n !== void 0 && t[0]?.time === n.time && (t.length === e.length || t.length === e.length + 1),
		prepend: e.length > 0 && t.length > e.length && t.at(-1)?.time === e.at(-1)?.time
	};
}
// src/primitives/barCountdown.ts
var ot = 60, st = 3600, ct = 5, lt = (e) => e.replace(/\d/g, "0"), P = (e) => String(e).padStart(2, "0");
function ut(e) {
	let t = Math.max(0, Math.floor(e));
	if (t >= 86400) return `${Math.floor(t / w)}d ${P(Math.floor(t % w / st))}h`;
	let n = Math.floor(t / st), r = `${P(Math.floor(t % st / ot))}:${P(t % ot)}`;
	return n > 0 ? `${P(n)}:${r}` : r;
}
function dt(e) {
	let t = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(e), n = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(e), [r, i, a] = t ? t.slice(1, 4).map((e) => Number.parseInt(e, 16)) : n?.slice(1, 4).map(Number) ?? [
		0,
		0,
		0
	];
	return .199 * (r ?? 0) + .687 * (i ?? 0) + .114 * (a ?? 0) > 160 ? "#000000" : "#ffffff";
}
var ft = class {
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
			return e === null ? "" : " " + lt(ut(e));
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
		let r = Me(t.time, n) - Date.now() / 1e3;
		return r < -60 ? null : r;
	}
	draw(e) {
		let { last: t } = this.state, n = this.params, r = this.secondsLeft();
		if (!t || !n || r === null) return;
		let { series: i, chart: a } = n, o = i.priceToCoordinate(t.close);
		if (o === null) return;
		let s = this.state.fixed || (t.close >= t.open ? this.state.up : this.state.down), { fontSize: c, fontFamily: l } = a.options().layout, u = c / 12 * 5, d = c + 2 * (c / 12 * 2.5), f = i.priceFormatter().format(t.close), p = ut(r);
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
		let { y: i, text: a, padding: o, labelHeight: s } = r, c = Math.ceil(e.measureText(r.priceText.replace(/[2-9]/g, "0")).width), l = Math.ceil(e.measureText(lt(a)).width), u = e.measureText(" ").width, d = (e) => Math.round((1 + o * 2 + e + ct) * t), f = d(c), p = Math.max(1, Math.floor(n)), m = Math.round(s * n);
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
		e.font = `${l * n}px ${u}`, e.fillStyle = dt(c), e.globalAlpha = .75, e.textAlign = "left", e.textBaseline = "middle";
		let d = e.measureText(o), f = ((d.actualBoundingBoxAscent || 0) - (d.actualBoundingBoxDescent || 0)) / 2;
		e.fillText(o, (ct + s + i) * t, a + r / 2 + f);
	}
}, pt = class {
	params = null;
	point = null;
	background = "#4c525e";
	views = [{
		coordinate: () => this.coordinate() ?? 0,
		text: () => this.point?.text ?? "",
		textColor: () => dt(this.background),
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
function mt(e, t) {
	if (!t) return e;
	let n = Math.max(0, Math.floor(t.from)), r = Math.min(e.length - 1, Math.ceil(t.to));
	return r < n ? [] : e.slice(n, r + 1);
}
function ht(e) {
	if (e.length === 0) return null;
	let t = -1e400, n = 1e400;
	for (let r of e) t = Math.max(t, r.high), n = Math.min(n, r.low);
	return {
		high: t,
		low: n
	};
}
var gt = class {
	series;
	lines = null;
	visible = !0;
	color = "#2962ff";
	lineWidth = 1;
	lineStyle = s.SparseDotted;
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
				e.fillStyle = this.color, e.beginPath(), e.roundRect(c, i - o / 2, s, o, 2), e.fill(), e.fillStyle = S(this.color), e.fillText(r, c + a, i);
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
		let e = ht(this.mode === "visible" ? mt(this.candles, this.range) : this.candles);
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
}, _t = 5;
function vt(e) {
	let t = [...e].sort((e, t) => e - t), n = t.slice(1).map((e, n) => e - (t[n] ?? e)).filter((e) => e > 0);
	if (n.length === 0) return [];
	let r = Math.min(...n), i = 10 ** (Math.floor(Math.log10(r) + 1e-6) + 1);
	return e.filter((e) => Math.abs(e / i - Math.round(e / i)) < 1e-6);
}
var yt = class {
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
			...Qe(e),
			tickmarksFormatter: (t) => {
				this.prices = this.showsPrices() ? vt(t) : [];
				let n = new Set(this.prices);
				return t.map((t) => n.has(t) ? "" : Ze(t, e));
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
		let o = Math.round(_t + n / 12 * _t);
		this.prices.forEach((n) => {
			let r = t.series.priceToCoordinate(n);
			if (r === null) return;
			let i = n.toFixed(this.precision), s = e.measureText(i), c = (s.actualBoundingBoxAscent - s.actualBoundingBoxDescent) / 2;
			e.fillText(i, o + a, r + c);
		});
	}
}, bt = 20, xt = ({ from: e, to: t }, n) => {
	let r = (e) => Math.log10(e + 10 ** -n) + n;
	return {
		from: r(e),
		to: r(t)
	};
};
function St(e, t) {
	e.setVisibleRange(xt(t, bt));
	let n = e.getVisibleRange();
	if (!n) return;
	let r = Math.round(Math.log10(n.to / t.to));
	e.setVisibleRange(xt(t, bt - r));
}
var Ct = class {
	last = null;
	zoom(e, t) {
		let { mode: n } = e.options(), r = e.getVisibleRange();
		if (!r || (n === l.Normal && e.setVisibleRange(et(r, t, !1)), n !== l.Logarithmic)) return;
		let i = et(this.last?.reported.from === r.from && this.last.reported.to === r.to && this.last ? this.last.exact : r, t, !0);
		St(e, i);
		let a = e.getVisibleRange();
		this.last = a && {
			exact: i,
			reported: a
		};
	}
}, wt = [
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
], Tt = wt.flat(), Et = (e) => Tt.some((t) => t === e);
function Dt(e) {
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
function Ot(e) {
	for (let [t, n] of [
		[1e9, "B"],
		[1e6, "M"],
		[1e3, "K"]
	]) if (Math.abs(e) >= t) return `${(e / t).toFixed(2)}${n}`;
	return e.toFixed(2);
}
function kt(e) {
	return `${e >= 0 ? "+" : ""}${e.toFixed(2)}%`;
}
function F(e, t = !1) {
	let n = Math.abs(e), r = e < 0 ? "-" : "", i = (e, t) => `${r}${Number(e.toFixed(+(e < 10)))}${t}`;
	return n >= 1e6 ? i(n / 1e6, "M") : n >= 1e3 ? i(n / 1e3, "K") : n >= 10 ? `${r}${Math.round(n)}` : n >= 1 ? `${r}${Number(n.toFixed(t ? 1 : 2))}` : `${r}${Number(t ? n.toPrecision(2) : n.toFixed(4))}`;
}
// src/math/logicalPosition.ts
var I = (e) => e;
function At(e, t) {
	let n = e.logicalToCoordinate(I(t)), r = e.logicalToCoordinate(I(t + 1));
	return n === null || r === null ? null : r - n;
}
function jt(e, t) {
	let n = Math.floor(t), r = e.logicalToCoordinate(I(n)), i = At(e, n);
	return r === null || i === null ? null : r + (t - n) * i;
}
function Mt(e, t) {
	let n = e.coordinateToLogical(t);
	if (n === null) return null;
	let r = e.logicalToCoordinate(I(n)), i = At(e, n);
	return r === null || !i ? null : n + (t - r) / i;
}
// src/math/crosshairBus.ts
function Nt() {
	let e = /* @__PURE__ */ new Set();
	return {
		publish: (t, n) => e.forEach((e) => e(t, n)),
		subscribe(t) {
			return e.add(t), () => e.delete(t);
		}
	};
}
// src/wheelZoom.ts
var Pt = .002, Ft = .0015, It = 100, Lt = 5, Rt = .9, zt = 33, Bt = 400, Vt = 30, Ht = .01;
function Ut(e, t) {
	return t === 1 ? e * zt : t === 2 ? e * Bt : e;
}
function Wt(e) {
	return e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? "pan" : e.metaKey || e.ctrlKey ? "zoom-cursor" : "zoom-last";
}
function Gt(e, t) {
	return (n) => e + Math.max(t, Rt * n) + .5;
}
function Kt(e, t, n) {
	let r = e, i = t;
	for (let e = 0; e < Vt; e += 1) {
		let e = (r + i) / 2;
		n(e) ? r = e : i = e;
	}
	return r;
}
function qt(e, t, n, r, i = 5) {
	let a = e.to - e.from;
	if (!(a > 0) || !Number.isFinite(t)) return e;
	let o = Math.min(e.to, Math.max(e.from, t)), s = (o - e.from) / a, c = a * Math.exp(n * Pt);
	c = Math.max(c, Math.min(a, i)), c = Math.min(c, Math.max(a, r.maxSpan ?? 1e400));
	let l = Math.min(r.min, e.from);
	s > 0 && (c = Math.min(c, (o - l) / s));
	let u = (t) => o + (1 - s) * t <= Math.max(r.maxRight(t), e.to) + Ht;
	c > a && !u(c) && (c = Kt(a, c, u));
	let d = o - s * c;
	return {
		from: d,
		to: d + c
	};
}
function Jt(e, t) {
	let n = t(e.to - e.from), r = e.to - n;
	return r <= Ht ? e : {
		from: e.from - r,
		to: n
	};
}
function Yt(e, t, n) {
	return e.to - (n - 1 - t) * (e.to - e.from) / n;
}
// src/time/weekends.ts
var Xt = 4;
function L(e) {
	let t = (Math.floor(e / w) + Xt) % 7;
	return t === 0 || t === 6;
}
function Zt(e, t, n) {
	if (!De(t)) return [];
	let r = t < 86400 ? ge(n) : (e) => e, i = [];
	return e.forEach((e, t) => {
		if (!L(r(e))) return;
		let n = i.at(-1);
		n && n[1] === t - 1 ? n[1] = t : i.push([t, t]);
	}), i;
}
function Qt(e, t) {
	return De(t) ? e.filter((e) => !L(e.time)) : e;
}
function $t(e, t, n) {
	let r = e[t], i = e[n];
	return r === void 0 || i === void 0 ? [] : [{
		before: e[t - 1],
		first: r,
		last: i,
		after: e[n + 1]
	}];
}
var en = class {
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
		let r = Zt(e, t, n);
		this.spans = r.flatMap(([t, n]) => $t(e, t, n)), this.params?.requestUpdate();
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
};
// src/time/sessionBreaks.ts
function tn(e) {
	return e < w;
}
function nn(e, t, n, r = !1) {
	if (!tn(t)) return [];
	let i = ge(n), a = e.map(i), o = (e) => Math.floor(e / w);
	return a.flatMap((e, t) => {
		let n = a[t - 1];
		return n !== void 0 && o(n) !== o(e) && !(r && L(e)) ? [t] : [];
	});
}
var rn = class {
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
		this.pairs = nn(e, t, n, r).flatMap((t) => {
			let n = e[t - 1], r = e[t];
			return n === void 0 || r === void 0 ? [] : [[n, r]];
		}), this.params?.requestUpdate();
	}
	paneViews() {
		return this.visible ? [this.paneView] : [];
	}
	draw(e, t) {
		let n = this.params?.chart.timeScale();
		n && (e.strokeStyle = this.color, e.lineWidth = this.width, be(e, this.dash, this.width), this.pairs.forEach(([r, i]) => {
			let a = n.timeToCoordinate(C(r)), o = n.timeToCoordinate(C(i));
			if (a === null || o === null) return;
			let s = (a + o) / 2;
			e.beginPath(), e.moveTo(Math.round(s) + .5, 0), e.lineTo(Math.round(s) + .5, t), e.stroke();
		}));
	}
}, an = [
	"left",
	"center",
	"right"
], on = [
	"above",
	"on",
	"below"
], sn = [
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
}, cn = [
	"measure",
	"long",
	"short"
], ln = [
	"arrowUp",
	"arrowDown",
	...cn
], un = Object.keys(R).filter(yn), dn = [
	"solid",
	"dashed",
	"dotted"
], fn = [
	1,
	2,
	3,
	4
], pn = [
	12,
	14,
	16,
	20,
	24,
	28
], mn = [
	0,
	.236,
	.382,
	.5,
	.618,
	.786,
	1
], hn = [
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
], gn = 1.5, _n = 2, vn = {
	arrowUp: "#089981",
	arrowDown: "#f23645"
};
function yn(e) {
	return typeof e == "string" && e in R;
}
function bn(e) {
	return e !== "text" && R[e].text;
}
function xn(e) {
	return {
		color: vn[e] ?? "#2962ff",
		opacity: 100,
		width: 2,
		dash: "solid",
		fill: R[e].fill,
		fillColor: null,
		fillOpacity: 15,
		fontSize: bn(e) ? 12 : 16,
		textColor: null,
		bold: !1,
		italic: !1,
		textAlign: "right",
		textPosition: "above",
		barsMode: "highLow"
	};
}
function Sn(e, t, n, r) {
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
	if (t <= i) return Ae(i, t, n, r);
	if (t >= a) return e.length - 1 + Ae(a, t, n, r);
	let o = 0, s = e.length - 1;
	for (; s - o > 1;) {
		let n = Math.floor((o + s) / 2);
		(e[n] ?? 0) <= t ? o = n : s = n;
	}
	let c = e[o] ?? t, l = e[s] ?? t;
	return o + (l === c ? 0 : (t - c) / (l - c));
}
function Cn(e, t, n, r = !1) {
	let i = e[0], a = e.at(-1);
	return i === void 0 || a === void 0 ? null : t < 0 ? O(i, t, n, r) : e[t] ?? O(a, t - (e.length - 1), n, r);
}
function B(e, t) {
	return Math.hypot(e.x - t.x, e.y - t.y);
}
function wn(e, t, n) {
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
		n && a && (i = Math.min(i, wn(e, n, a)));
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
function Tn(e, t, n) {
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
function En(e, t) {
	return mn.map((n) => ({
		level: n,
		price: t + (e - t) * n
	}));
}
function Dn(e, t, n) {
	let r = Math.atan2(t.y - e.y, t.x - e.x), i = (e) => ({
		x: t.x - n * Math.cos(r + e),
		y: t.y - n * Math.sin(r + e)
	});
	return [i(Math.PI / 7), i(-Math.PI / 7)];
}
function On(e, t) {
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
function kn(e, t, n) {
	return hn.map((r) => ({
		level: r,
		price: n + (t - e) * r
	}));
}
function An(e, t, n, r) {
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
function jn(e, t) {
	let n = e[0], r = e.at(-1);
	if (!n || !r || e.length < 3) return [...e];
	let i = -1, a = 0;
	for (let t = 1; t < e.length - 1; t += 1) {
		let o = e[t], s = o ? wn(o, n, r) : 0;
		s > a && (a = s, i = t);
	}
	if (a <= t) return [n, r];
	let o = jn(e.slice(0, i + 1), t), s = jn(e.slice(i), t);
	return [...o, ...s.slice(1)];
}
function Mn(e, t, n, r = !1) {
	let i = Math.floor(t), a = Cn(e, i, n, r), o = Cn(e, i + 1, n, r);
	return a === null || o === null ? null : a + (t - i) * (o - a);
}
// src/drawings/barsPattern.ts
var Nn = 2;
function Pn(e, t, n) {
	let r = Math.min(t, n), i = Math.max(t, n), a = e.filter(({ time: e }) => e >= r && e <= i), o = a[0], s = a.at(-1);
	if (!o || !s || a.length < 2) return null;
	let { high: c, low: l } = Fn(a);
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
function Fn(e) {
	return e.reduce((e, t) => ({
		high: Math.max(e.high, t.high),
		low: Math.min(e.low, t.low)
	}), {
		high: -1e400,
		low: 1e400
	});
}
function In(e, t) {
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
var Ln = (e) => e !== "highLow" && e !== "openClose";
function Rn(e, t, [n, r], [i, a], o) {
	if (!n || !r || !i || !a) return [];
	let { high: s, low: c } = Fn(e), l = (e) => o(n.price + (s === c ? .5 : (s - e) / (s - c)) * (r.price - n.price)), u = (a.x - i.x) / Math.max(e.length - 1, 1);
	return e.flatMap((e, n) => {
		let [r, a] = In(e, t).map(l);
		return r == null || a == null ? [] : [{
			x: i.x + n * u,
			from: r,
			to: a
		}];
	});
}
function zn(e, t, n, r, i, a) {
	let o = (e) => z(r, e, i, a), s = o(t.time), c = o(n.time);
	return e.map((e) => {
		let l = o(e.time);
		return {
			time: (s === null || c === null || l === null ? null : Mn(r, l + c - s, i, a)) ?? e.time,
			price: e.price + n.price - t.price
		};
	});
}
var Bn = ([e, t]) => e && t ? [{
	time: t.time,
	price: e.price
}, {
	time: e.time,
	price: t.price
}] : [], Vn = ([e, t]) => e && t ? [{
	time: e.time,
	price: t.price
}, {
	time: t.time,
	price: e.price
}] : [], Hn = 20, Un = 2, Wn = 4, Gn = .001, Kn = (e) => e === "long" || e === "short";
function qn(e, t) {
	let n = e.slice(-14), r = n.reduce((e, t) => e + (t.high - t.low), 0), i = n.length > 0 ? r / n.length : 0;
	return i > 0 ? i : Math.abs(t) * Gn || Gn;
}
function Jn(e, t, n, r, i) {
	let a = e === "long" ? 1 : -1;
	return [
		t,
		{
			time: O(t.time, 20, r, i),
			price: t.price + a * Wn * n
		},
		{
			time: t.time,
			price: t.price - a * Un * n
		}
	];
}
function Yn(e) {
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
function Xn(e, t) {
	if (!Kn(e)) return t;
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
function Zn(e, t, n) {
	let r = t.price - e.price;
	return {
		change: r,
		percent: e.price === 0 ? 0 : r / Math.abs(e.price) * 100,
		bars: n,
		seconds: t.time - e.time
	};
}
function Qn(e) {
	let t = Math.floor(Math.abs(e) / 60), n = Math.floor(t / 1440), r = Math.floor(t % 1440 / 60);
	if (n > 0) return r > 0 ? `${n}d ${r}h` : `${n}d`;
	if (r > 0) {
		let e = t % 60;
		return e > 0 ? `${r}h ${e}m` : `${r}h`;
	}
	return `${t}m`;
}
function $n(e, t, n) {
	let r = e.change >= 0 ? "+" : "-", i = t(Math.abs(e.change)), a = Math.abs(e.percent).toFixed(2), o = n.replace("{count}", String(Math.abs(e.bars)));
	return [`${r}${i} (${r}${a}%)`, `${o}, ${Qn(e.seconds)}`];
}
// src/drawings/magnet.ts
function er(e, t, n, r) {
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
	dashed: s.LargeDashed,
	dotted: s.SparseDotted
}, tr = /* @__PURE__ */ new Set([
	"line",
	"step",
	"lineMarkers",
	"area",
	"baseline"
]), nr = (e) => e === "candles" || e === "hollow" || e === "footprint", W = (e) => ({
	time: C(e.time),
	open: e.open,
	high: e.high,
	low: e.low,
	close: e.close
}), rr = (e, t) => ({
	time: C(e.time),
	value: e.volume,
	color: e.close >= e.open ? t.volumeUp : t.volumeDown
});
function ir(e, t, n) {
	let r = {
		time: C(e.time),
		value: e.close
	};
	if (t !== "columns") return r;
	let i = e.close >= e.open ? n.up : n.down;
	return {
		...r,
		color: x(i, 60)
	};
}
function ar(e, t, n) {
	return e === "heikinAshi" ? Dt(t).map(W) : e === "bars" ? t.map(W) : t.map((t) => ir(t, e, n));
}
var or = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t,
	borderUpColor: e,
	borderDownColor: t,
	wickUpColor: e,
	wickDownColor: t
}), sr = ({ up: e, down: t }) => ({
	topLineColor: e,
	topFillColor1: x(e, 28),
	topFillColor2: x(e, 4),
	bottomLineColor: t,
	bottomFillColor1: x(t, 4),
	bottomFillColor2: x(t, 28)
}), cr = ({ up: e, down: t }) => ({
	upColor: e,
	downColor: t
}), lr = ({ line: e }) => ({
	lineColor: e,
	topColor: x(e, 28),
	bottomColor: x(e, 2)
}), ur = ({ line: e }) => ({ color: e });
function dr(e, t) {
	return (n, r) => n.addSeries(o, {
		...ur(r),
		lineType: e,
		pointMarkersVisible: t
	}, 0);
}
var fr = {
	bars: (e, n) => e.addSeries(t, {
		...cr(n),
		thinBars: !1
	}, 0),
	heikinAshi: (e, t) => e.addSeries(r, or(t), 0),
	area: (t, n) => t.addSeries(e, lr(n), 0),
	baseline: (e, t, r) => e.addSeries(n, {
		baseValue: {
			type: "price",
			price: rt(r)
		},
		...sr(t)
	}, 0),
	columns: (e) => e.addSeries(a, {}, 0),
	line: dr(c.Simple, !1),
	lineMarkers: dr(c.Simple, !0),
	step: dr(c.WithSteps, !1)
};
function pr(e, t, n, r) {
	return (fr[t] ?? dr(c.Simple, !1))(e, n, r);
}
var mr = {
	bars: cr,
	heikinAshi: or,
	area: lr,
	baseline: sr,
	columns: () => ({})
};
function hr(e, t, n, r) {
	let i = (mr[t] ?? ur)(n);
	e.applyOptions(i), t === "columns" && e.setData(ar(t, r, n));
}
var gr = class {
	bars = M([]);
	previous;
	next(e, t) {
		let n = M(e);
		return tt(n, this.bars) || (this.bars = n, this.previous = Dt(e.slice(0, -1)).at(-1)), nt(this.previous, t);
	}
};
function _r(e, t, n, r, i) {
	let a = n.at(-1);
	a && (t === "heikinAshi" ? e.update(W(i.next(n, a))) : t === "bars" ? e.update(W(a)) : e.update(ir(a, t, r)));
}
function vr(e, t, n, r = !0) {
	let i = !nr(e) || !r, a = e === "hollow" || t.hollow, o = (e) => i ? "transparent" : e;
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
function yr(e, t) {
	return {
		priceLineVisible: e.lastPriceLine,
		priceLineWidth: j(e.lastPriceLineWidth),
		priceLineStyle: U[e.lastPriceLineDash],
		lastValueVisible: e.lastPriceLabel,
		priceLineColor: t
	};
}
function br(e, t) {
	return tr.has(e) ? {
		lineWidth: j(t.lineChartWidth),
		lineStyle: U[t.lineChartDash]
	} : {};
}
// src/core/chartOptions.ts
var xr = {
	normal: l.Normal,
	log: l.Logarithmic,
	percent: l.Percentage
}, G = 1.5, Sr = 6;
function Cr(e, t) {
	return e * t / 6;
}
function wr(e) {
	let t = {
		width: j(e.crosshairWidth),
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
function Tr(e) {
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
var Er = (e, t) => (/* @__PURE__ */ new Date(E(e, t) * 1e3)).getUTCDay();
function Dr(e, t) {
	let { weekdays: n, timeZone: r, timeframeSeconds: i } = t;
	return `${n[Er(e, r)] ?? ""} ${(i < 86400 ? ve : _e)(e, r)}`.trim();
}
// src/core/wheelControl.ts
var Or = Object.freeze({
	mouseWheel: !1,
	pinch: !0,
	axisPressedMouseMove: !0,
	axisDoubleClickReset: !0
}), kr = .8, Ar = (e) => ({
	from: e.from - .5,
	to: e.to + .5
}), jr = (e) => ({
	from: e.from + .5,
	to: e.to - .5
});
function Mr(e) {
	let t = e.timeScale();
	return t.width() / t.options().minBarSpacing;
}
function Nr(e, { clientX: t, clientY: n }) {
	let r = e.panes().findIndex((e) => {
		let t = e.getHTMLElement()?.getBoundingClientRect();
		return t !== void 0 && n >= t.top && n < t.bottom;
	});
	if (r < 0) return null;
	let i = e.priceScale("right", r);
	return t < e.chartElement().getBoundingClientRect().right - i.width() ? null : i;
}
function Pr(e, t, n) {
	let r = Nr(e, n);
	if (!r) return !1;
	let i = Math.max(-100, Math.min(100, n.deltaY));
	return i !== 0 && t.zoom(r, Math.exp(i * Ft)), !0;
}
function Fr(e, t) {
	let n = e.chartElement(), r = e.timeScale(), i = new Ct();
	e.applyOptions({
		handleScale: { ...Or },
		timeScale: { fixRightEdge: !1 }
	});
	let a = () => Gt(t.lastIndex(), t.rightOffset()), o = null, s = () => o ?? r.getVisibleLogicalRange(), c = (e) => {
		let t = jr(e);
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
		return Yt(i, t - n.getBoundingClientRect().left - o, a);
	}, u = (e, t) => {
		let n = Ut(e.deltaY, e.deltaMode) * kr / r.options().barSpacing;
		c(Jt({
			from: t.from + n,
			to: t.to + n
		}, a()));
	}, d = (n) => {
		let r = Wt(n);
		if (r === "pan" && n.deltaX !== 0) return !1;
		let i = s(), o = t.lastIndex();
		if (i === null || o < 0 || n.deltaY === 0) return !1;
		let d = Ar(i);
		if (r === "pan") return u(n, d), !0;
		let f = r === "zoom-cursor" ? l(n.clientX, d) ?? o : o, p = Ut(n.deltaY, n.deltaMode), m = {
			min: -.5,
			maxRight: a(),
			maxSpan: Mr(e)
		};
		return c(qt(d, f, p, m)), !0;
	}, f = (t) => !Pr(e, i, t) && !d(t) ? !1 : (t.preventDefault(), t.stopPropagation(), !0), p = (e) => {
		if (e === null || o !== null || t.lastIndex() < 0) return;
		let n = Ar(e), r = Jt(n, a());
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
function Ir(e) {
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
function Lr(e, t) {
	return t.alertLines ? e.map(({ id: e, price: t }) => ({
		id: e,
		price: t
	})) : [];
}
var Rr = class {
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
		let t = (this.options.createPlugin ?? zr)(this.pluginOptions());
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
		e.setInputEnabled(r), !r && this.held && !this.heldReleased && (this.heldReleased = !0, this.options.extensions.releaseInput()), e.setColors(Ir(t)), e.setLineStyle(n.alertLineWidth, ye(n.alertLineDash, n.alertLineWidth)), e.setAlerts(Lr(this.alerts, n));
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
}, zr = (e) => new h(e);
// src/drawings/drawingToolsPreview.ts
function Br(e, t, n, r = "") {
	return {
		id: e,
		kind: t,
		points: n,
		style: xn(t),
		text: t === "text" ? r : "",
		locked: !1
	};
}
var Vr = class {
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
}, Hr = class {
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
		t && (this.stroke = null, this.unlisten(), this.options.extensions.releaseInput(), this.preview.show(null), e && Ur(t) && this.add(t));
	}
	add(e) {
		let t = this.points.strokePoints(jn(e.pixels, gn), e.times);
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
		}), this.preview.show(Br("preview", "brush", this.points.strokePoints(t.pixels, t.times))));
	};
	onEnd = () => this.end(!0);
};
function Ur({ pixels: e }) {
	let [t] = e;
	return e.some((e) => t !== void 0 && B(t, e) > 1.5);
}
// src/drawings/drawingToolsDrag.ts
function Wr(e, t, n) {
	return e.map((e) => e.id === t ? {
		...e,
		points: n
	} : e);
}
var Gr = class {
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
		t.points = s ? Xn(s, c) : c, this.options.primitive()?.update({ drawings: Wr(o, t.id, t.points) });
	};
	moved(e, t, n) {
		if (t !== "barsPattern" || e.handle) return Sn(e.original, e.handle, e.start, n);
		let { barSeconds: r, skipWeekends: i } = this.options.state(), a = this.points.candles().map((e) => e.time);
		return zn(e.original, e.start, n, a, r, i);
	}
	onEnd = () => {
		let e = this.drag;
		if (this.stop(), !e) return;
		let t = this.options.drawings(), n = t.some((t) => t.id === e.id);
		e.points === e.original || !n ? this.options.primitive()?.update({ drawings: t }) : (this.options.keepDrawings(Wr(t, e.id, e.points)), this.options.events().onDrawingMove?.(e.id, e.points));
	};
	onBlur = () => {
		this.drag && (this.stop(), this.options.primitive()?.update({ drawings: this.options.drawings() }));
	};
}, Kr = 32;
function qr(e, t) {
	let n = [e.x, t.x], r = [e.y, t.y], i = e.x <= t.x == e.y <= t.y, a = n.flatMap((e, t) => r.map((n, r) => ({
		x: e,
		y: n,
		moves: {
			time: t,
			price: r
		},
		shape: "circle",
		cursor: t === r === i ? "nwse-resize" : "nesw-resize"
	}))), o = Math.abs(e.y - t.y) < Kr ? [] : n.map((n, r) => ({
		x: n,
		y: (e.y + t.y) / 2,
		moves: {
			time: r,
			price: null
		},
		shape: "square",
		cursor: "ew-resize"
	})), s = Math.abs(e.x - t.x) < Kr ? [] : r.map((n, r) => ({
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
function Jr(e) {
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
function Yr(e, t) {
	if (e === "brush") return [];
	let [n, r] = t;
	return (e === "rectangle" || e === "barsPattern") && n && r ? qr(n, r) : e === "long" || e === "short" ? Jr(t) : t.map(({ x: e, y: t }, n) => ({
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
function Xr(e, t) {
	return t.x < e.x || t.x === e.x && t.y > e.y ? [t, e] : [e, t];
}
var Zr = {
	left: "right",
	center: "center",
	right: "left"
};
function Qr(e, t) {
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
	let [u, d] = Xr(l.start, l.end);
	return {
		from: u,
		to: d,
		align: u === l.start ? t : Zr[t]
	};
}
function $r({ kind: e, style: t }, n, { width: r, height: i }) {
	let [a, o, s] = n, c = t.textAlign;
	if (!a) return null;
	let l = (e, t) => {
		let [n, r] = Xr(e, t);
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
		case "path": return Qr(n, c);
		case "channel": {
			if (!o || !s) return null;
			let { base: e, parallel: n, middle: r } = Tn(a, o, s), [i, c] = n[0].y < e[0].y ? [n, e] : [e, n], u = {
				above: i,
				on: r,
				below: c
			}[t.textPosition];
			return l(u[0], u[1]);
		}
		default: return null;
	}
}
function ei({ from: e, to: t, align: n }, r, i) {
	let a = B(e, t) - r;
	return n === "center" || a < 2 * i ? a / 2 : n === "left" ? i : a - i;
}
// src/drawings/DrawingsPrimitive.ts
var K = 6, q = 4.5, ti = "#2962ff", ni = 8, ri = 4, J = "-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, sans-serif", ii = "#089981", ai = "#f23645", oi = 18, si = `12px ${J}`, ci = .6, Y = 5, X = 15, li = "measure", ui = {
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
}, di = (e) => 8 + e * 2;
function fi(e, t) {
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
function pi(e) {
	return b(e.fillColor ?? e.color, e.fillOpacity);
}
function mi(e, t) {
	e.save(), e.fillStyle = pi(t), e.fill(), e.restore();
}
var hi = class {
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
				text: () => t(C(i.time)),
				textColor: () => S(a),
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
				axisLabelTextColor: S(r)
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
			let [r] = Yr(e.kind, t).filter((e) => B(e, n) <= ni).sort((e, t) => B(e, n) - B(t, n));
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
				let e = z(r, s.time, i, a), c = e === null ? null : jt(n, e), l = t.series.priceToCoordinate(s.price);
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
		let l = b(s.color, s.opacity);
		e.strokeStyle = l, e.fillStyle = l, e.lineWidth = s.width, e.lineJoin = "round", be(e, s.dash, s.width);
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
				Z(e, this.outline(t, n), !0), s.fill && mi(e, s), e.stroke();
				return;
			case "circle":
				if (!d) return;
				e.beginPath(), e.arc(u.x, u.y, B(u, d), 0, Math.PI * 2), s.fill && mi(e, s), e.stroke();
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
			bars: Rn(n, e.style.barsMode, e.points, t, (e) => this.priceToY(e)),
			spacing: r && i ? Math.abs(i.x - r.x) / Math.max(n.length - 1, 1) : 0
		};
	}
	drawBars(e, t, n) {
		let { bars: r, spacing: i } = this.patternBars(t);
		if (e.setLineDash([]), Ln(t.drawing.style.barsMode)) {
			Z(e, r.map(({ x: e, from: t }) => ({
				x: e,
				y: t
			}))), e.stroke();
			return;
		}
		let a = Math.max(i * ci, 1);
		for (let { x: t, from: i, to: o } of r) t < -a || t > n + a || e.fillRect(t - a / 2, Math.min(i, o), a, Math.max(Math.abs(o - i), 1));
	}
	drawChip(e, t, n, r, i) {
		e.save(), e.setLineDash([]), e.font = si, e.textBaseline = "middle", e.textAlign = "center";
		let a = Math.max(...t.map((t) => e.measureText(t).width)) + 10, o = t.length * X + Y;
		e.fillStyle = i, e.beginPath(), e.roundRect(n - a / 2, r, a, o, 3), e.fill(), e.fillStyle = S(i), t.forEach((t, i) => e.fillText(t, n, r + Y / 2 + (i + .5) * X)), e.restore();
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
		let o = Zn(i, a, this.barsBetween(i, a)), s = o.change >= 0 ? ii : ai, c = Math.min(n.x, r.x), l = Math.min(n.y, r.y);
		e.fillStyle = b(s, oi), e.fillRect(c, l, Math.abs(r.x - n.x), Math.abs(r.y - n.y)), e.strokeStyle = s, e.lineWidth = 1, e.setLineDash([]);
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
			let [r, i] = Dn(t, n, 7);
			Z(e, [
				r,
				n,
				i
			]), e.stroke();
		}
		let f = $n(o, (e) => this.formatPrice(e), this.state.measureBars), p = f.length * X + Y, m = o.change >= 0;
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
		let a = Yn(t.points), o = [{
			y: r.y,
			color: ii,
			kind: "target"
		}, {
			y: i.y,
			color: ai,
			kind: "stop"
		}];
		e.lineWidth = 1, e.setLineDash([]), o.forEach(({ y: i, color: o, kind: s }) => {
			Z(e, this.zone(n, r, i), !0), e.fillStyle = b(o, oi), e.fill(), e.strokeStyle = o, Z(e, [{
				x: n.x,
				y: i
			}, {
				x: r.x,
				y: i
			}]), e.stroke();
			let c = t.points[s === "target" ? 1 : 2]?.price ?? 0, l = s === "target" ? a.rewardPercent : a.riskPercent, u = i < n.y ? -1 : 1;
			this.drawChip(e, [`${this.formatPrice(c)} (${l.toFixed(2)}%)`], (n.x + r.x) / 2, u < 0 ? i - X - Y - 4 : i + 4, o);
		}), e.strokeStyle = b("#787b86", 100), Z(e, [n, {
			x: r.x,
			y: n.y
		}]), e.stroke();
		let s = r.y < n.y ? -1 : 1;
		this.drawChip(e, [`R:R ${a.ratio.toFixed(2)}`], (n.x + r.x) / 2, s < 0 ? n.y - X - Y - 2 : n.y + 2, "#787b86");
	}
	placeLineText(e, { drawing: t, points: n }, r) {
		let { style: i } = t, a = t.text.replace(/\s+/g, " ").trim(), o = a && bn(t.kind) ? $r(t, n, r) : null;
		if (!o) return null;
		let s = `${i.italic ? "italic " : ""}${i.bold ? "bold " : ""}${i.fontSize}px ${J}`;
		e.save(), e.font = s;
		let c = e.measureText(a).width;
		e.restore();
		let l = 8 + (t.kind === "arrow" ? di(i.width) : 0);
		return {
			label: a,
			font: s,
			width: c,
			origin: o.from,
			angle: Math.atan2(o.to.y - o.from.y, o.to.x - o.from.x),
			start: ei(o, c, l)
		};
	}
	cutOutText(e, { style: t }, n, { width: r, height: i }) {
		let a = t.fontSize * .6, o = new Path2D();
		o.rect(0, 0, r, i);
		let s = new Path2D();
		s.rect(n.start - ri, -a, n.width + 8, 2 * a), o.addPath(s, new DOMMatrix().translate(n.origin.x, n.origin.y).rotate(n.angle * 180 / Math.PI)), e.clip(o, "evenodd");
	}
	drawLineText(e, { style: t }, n) {
		let r = t.width / 2 + ri, { baseline: i, y: a } = fi(t.textPosition, r);
		e.save(), e.translate(n.origin.x, n.origin.y), e.rotate(n.angle), e.font = n.font, e.textBaseline = i, e.fillStyle = b(t.textColor ?? t.color, t.opacity), e.fillText(n.label, n.start, a), e.restore();
	}
	drawArrow(e, t) {
		let [n, r] = t;
		if (!n || !r) return;
		Z(e, [n, r]), e.stroke();
		let [i, a] = Dn(n, r, di(e.lineWidth));
		e.setLineDash([]), Z(e, [
			i,
			r,
			a
		]), e.stroke();
	}
	drawChannel(e, t, [n, r, i], a) {
		if (!n || !r) return;
		let o = Tn(n, r, i ?? n);
		t.style.fill && i && (Z(e, [...o.base, ...[...o.parallel].reverse()], !0), mi(e, t.style)), Z(e, o.base), e.stroke(), i && (Z(e, o.parallel), e.stroke(), e.save(), a?.(), e.lineWidth = 1, e.setLineDash([4, 4]), Z(e, o.middle), e.stroke(), e.restore());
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
		let o = Math.min(n.x, r.x), s = Math.max(n.x, r.x), c = En(i.price, a.price).flatMap((e) => {
			let t = this.priceToY(e.price);
			return t === null ? [] : [{
				...e,
				y: t
			}];
		});
		c.forEach((n, r) => {
			let i = ui[n.level] ?? t.style.color, a = c[r + 1];
			t.style.fill && a && (e.save(), e.globalAlpha = t.style.fillOpacity / 100 / 1.5, e.fillStyle = ui[a.level] ?? i, e.fillRect(o, n.y, s - o, a.y - n.y), e.restore()), e.strokeStyle = i, Z(e, [{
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
		let u = Math.min(i.x, a.x, o.x), d = Math.max(r, u), f = kn(s.price, c.price, l.price).flatMap((e) => {
			let t = this.priceToY(e.price);
			return t === null ? [] : [{
				...e,
				y: t
			}];
		});
		f.forEach((n, r) => {
			let i = ui[n.level] ?? t.style.color, a = f[r + 1];
			t.style.fill && a && (e.save(), e.globalAlpha = t.style.fillOpacity / 100 / 1.5, e.fillStyle = ui[a.level] ?? i, e.fillRect(u, n.y, d - u, a.y - n.y), e.restore()), e.strokeStyle = i, Z(e, [{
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
		let s = An(i, a, o, r);
		t.style.fill && (e.save(), e.globalAlpha = t.style.fillOpacity / 100, e.fillStyle = t.style.fillColor ?? t.style.color, Z(e, [...s.first, ...[...s.second].reverse()], !0), e.fill(), e.restore()), [
			s.median,
			s.first,
			s.second
		].forEach((t) => {
			Z(e, [...t]), e.stroke();
		}), e.lineWidth = 1, e.setLineDash([4, 4]), Z(e, [a, o]), e.stroke();
	}
	drawHandles(e, { drawing: t, points: n }) {
		e.save(), e.setLineDash([]), e.lineWidth = 1.5, e.strokeStyle = ti, e.fillStyle = "#000000", Yr(t.kind, n).forEach(({ x: t, y: n, shape: r }) => {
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
			case "arrowUp": return On(n, -1);
			case "arrowDown": return On(n, 1);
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
				let t = An(r, i, a, this.params?.chart.timeScale().width() ?? 0), s = [...t.first, ...[...t.second].reverse()];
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
				let t = Tn(r, i, a), s = [...t.base, ...[...t.parallel].reverse()];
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
				return Ln(e.style.barsMode) ? o(V(n, r.map(({ x: e, from: t }) => ({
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
		let l = kn(a.price, o.price, s.price).flatMap((e) => {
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
		let c = En(i.price, a.price).flatMap((e) => {
			let t = this.priceToY(e.price);
			return t === null ? [] : [t];
		}), l = Math.min(...c.map((e) => Math.abs(r.y - e)));
		return e.style.fill && r.y >= Math.min(...c) && r.y <= Math.max(...c) ? Math.min(l, K) : l <= K ? l : null;
	}
}, gi = class {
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
		this.measure && this.options.preview.show(Br(li, "measure", [this.measure.a, this.measure.b]));
	}
}, _i = 6, vi = class {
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
		let r = yi(e);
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
		return yi(e) === null && n !== void 0 && this.isSamePoint(n, t);
	}
	isSamePoint(e, t) {
		let n = this.options.points.priceY(e.price), r = this.options.points.priceY(t.price);
		return e.time === t.time && n !== null && r !== null && Math.abs(n - r) < _i;
	}
	copiedBars([e, t]) {
		return e && t ? Pn(this.options.points.candles(), e.time, t.time) : null;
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
		if (!t || !Kn(e)) return this.pending;
		let { barSeconds: n, skipWeekends: r } = this.options.tools.state();
		return Jn(e, t, qn(this.options.points.candles(), t.price), n, r);
	}
	showPreview(e) {
		let t = this.options.tool();
		t !== "cursor" && t !== "alert" && this.options.preview.showKeyed(JSON.stringify(e), () => {
			let n = t === "barsPattern" ? this.copiedBars(e) : null;
			return {
				...Br("preview", t, n?.points ?? e, "…"),
				...n && { bars: n.bars }
			};
		});
	}
};
function yi(e) {
	let t = R[e];
	return t.clicks ?? t.points;
}
// src/drawings/drawingToolsPoints.ts
var bi = 30, xi = class {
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
		let a = er(e.price, r, (e) => {
			let t = this.priceY(e);
			return t === null ? 1e400 : Math.abs(t - i);
		}, bi);
		return {
			time: e.time,
			price: a
		};
	}
	strokePoints(e, t) {
		let n = this.options.extensions.chart.timeScale(), r = this.options.extensions.priceSeries(), { barSeconds: i, skipWeekends: a } = this.options.state();
		return e.flatMap(({ x: e, y: o }) => {
			let s = Mt(n, e), c = r.coordinateToPrice(o), l = s === null ? null : Mn(t, s, i, a);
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
		return i && e < Me(i.time, this.options.state().barSeconds) ? i : null;
	}
}, Si = 4, Ci = class {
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
		let t = new xi(e);
		this.points = t;
		let n = new Vr(() => e.primitive());
		this.pending = new vi({
			tools: e,
			points: t,
			preview: n,
			tool: () => this.tool
		}), this.brush = new Hr(e, t, n), this.drag = new Gr(e, t), this.measure = new gi({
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
		if (r && wi(r, n)) return !1;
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
function wi(e, t) {
	return Math.hypot(t.clientX - e.x, t.clientY - e.y) > Si;
}
// src/drawings/drawingsFeature.ts
var Ti = class {
	options;
	primitive = null;
	detach = null;
	drawings = [];
	selected = null;
	tools;
	constructor(e) {
		this.options = e, this.tools = new Ci({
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
		let { extensions: e } = this.options, t = (this.options.createPrimitive ?? Ei)();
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
}, Ei = () => new hi();
// src/compare/compare.ts
function Di(e, t) {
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
function Oi(e, t, n) {
	let r = t.at(-1)?.close;
	return r !== void 0 && e.at(-1)?.time === n ? {
		time: n,
		value: r
	} : null;
}
function ki(e, t) {
	let n = 0, r = e.length - 1, i;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2), o = e[a];
		if (!o) break;
		o.time <= t ? (i = o, n = a + 1) : r = a - 1;
	}
	return i;
}
function Ai(e, t) {
	let n = 0, r = e.length - 1, i;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2), o = e[a];
		if (!o) break;
		o.time >= t ? (i = o, r = a - 1) : n = a + 1;
	}
	return i;
}
function ji(e, t, n) {
	let r = t === void 0 ? e[0] : Ai(e, t), i = n === null ? e.at(-1) : ki(e, n);
	return !r || !i || r.value === 0 || i.time < r.time ? null : (i.value / r.value - 1) * 100;
}
function Mi(e, t) {
	let n = 0;
	for (; n < e.length;) {
		let r = e[n], i = t[n];
		if (r?.time !== i?.time || r?.value !== i?.value) break;
		n += 1;
	}
	return n;
}
function Ni(e, t) {
	if (t.length < e.length) return null;
	if (e.length === 0) return t.length === 0 ? -1 : null;
	let n = Mi(e, t);
	if (n === e.length && t.length === e.length) return -1;
	if (n < e.length - 1) return null;
	let r = e[e.length - 1], i = t[n];
	return r && i && i.time < r.time ? null : n;
}
// src/compare/compareFeature.ts
function Pi(e, t, n) {
	let r = Ni(t, n);
	if (r === null) e.setData(n.map((e) => ({
		time: C(e.time),
		value: e.value
	})));
	else if (!(r < 0)) for (let t of n.slice(r)) e.update({
		time: C(t.time),
		value: t.value
	});
}
var Fi = class {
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
		let t = N(e.time), n = t !== null && e.point ? t : null;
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
			let e = this.line(t), r = Di(t.candles, n);
			Pi(e.series, e.points, r), e.points = r;
		}
		this.emit();
	}
	tickLines(e) {
		let t = this.entries.filter((e) => !e.hidden);
		for (let n of t) {
			let t = this.lines.get(n.key), r = t && Oi(t.points, n.candles, e);
			if (!t || !r) {
				this.syncLines();
				return;
			}
			t.points.at(-1)?.value !== r.value && (t.series.update({
				time: C(r.time),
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
			let i = ji(t.points, n, this.hoveredTime);
			i !== null && (r[e] = i);
		}
		return r;
	}
	emit() {
		this.options.events().onCompareChange?.(this.changes());
	}
};
// src/footprint/rows.ts
function Ii(e, t, n = 14) {
	let r = Math.max(e / n, t), i = 10 ** Math.floor(Math.log10(r)), a = [
		1,
		2,
		2.5,
		5,
		10
	].find((e) => e * i >= r) ?? 10;
	return Math.max(a * i, t);
}
function Li(e, t) {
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
var Ri = 14, zi = 44, Bi = 9, Vi = (e) => e.buy + e.sell;
function Hi(e) {
	let t;
	for (let [n, r] of e) (t === void 0 || Vi(r) > Vi(e.get(t) ?? r)) && (t = n);
	return t;
}
var Ui = class {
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
		let { series: i, chart: a } = r, o = i.coordinateToPrice(0), s = i.coordinateToPrice(Ri);
		if (o === null || s === null) return;
		let c = Ii(Math.abs(o - s), this.state.tick, 1), l = a.timeScale().options().barSpacing;
		e.useMediaCoordinateSpace(({ context: e, mediaSize: t }) => {
			for (let r of n) {
				let n = a.timeScale().timeToCoordinate(C(r.time));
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
		let r = Li(t, n.step);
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
		let i = Math.max(...[...t.values()].map(Vi), 1e-12), a = Hi(t);
		for (let [o, s] of t) {
			let t = this.y(o + n), c = this.y(o);
			t !== null && c !== null && this.drawCell(e, s, {
				left: r.left,
				top: t,
				width: r.cellsWidth,
				height: c - t,
				share: Vi(s) / i,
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
		e.globalAlpha = .18 + .42 * s, e.fillStyle = t.buy >= t.sell ? this.state.up : this.state.down, e.fillRect(r, i + .5, a * s, Math.max(1, o - 1)), e.globalAlpha = 1, c && (e.strokeStyle = this.state.text, e.lineWidth = 1, e.strokeRect(r + .5, i + .5, a - 1, o - 1)), a >= zi && o >= Bi && this.drawCellText(e, t, n);
	}
	drawCellText(e, t, n) {
		let { left: r, top: i, width: a, height: o } = n;
		e.fillStyle = this.state.text, e.font = `${Math.min(11, o - 2)}px ${this.fontFamily()}`, e.textAlign = "center", e.textBaseline = "middle", e.fillText(`${F(t.sell, !0)}×${F(t.buy, !0)}`, r + a / 2, i + o / 2, a - 4);
	}
	drawDelta(e, t, n, r, i) {
		if (r < zi) return;
		let a = 0;
		for (let e of t.levels.values()) a += e.buy - e.sell;
		e.fillStyle = a >= 0 ? this.state.up : this.state.down, e.font = `11px ${this.fontFamily()}`, e.textAlign = "center", e.textBaseline = "top", e.fillText(`${a > 0 ? "+" : ""}${F(a, !0)}`, n + r / 2, i + 4, r - 4);
	}
}, Wi = class {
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
		let e = (this.options.createPrimitive ?? Gi)();
		this.primitive = e, this.detach = this.options.extensions.attachPrimitive(e), e.update({ bars: this.bars }), this.refresh();
	}
}, Gi = () => new Ui();
// src/indicators/indicatorScale.ts
function Ki(e, t) {
	return t.ownScale ? `indicator:${e}:${t.key}` : void 0;
}
function qi(e, t) {
	return e > 0 || t.ownScale === !0;
}
function Ji(e, t, n) {
	let r = M(t);
	return n && tt(n.bars, r) ? n : {
		bars: r,
		compute: e.tail ? e.tail(t.slice(0, -1)) : null
	};
}
function Yi(e) {
	return e.map((e) => e.points.at(-1) ?? null);
}
function Xi(e, t, n) {
	return e.compute ? e.compute(t).map((e) => e === null ? null : {
		...e,
		time: t.time
	}) : Yi(n());
}
function Zi(e, t, n, r, i) {
	if (!e) return i ? { time: C(n) } : null;
	let a = C(e.time);
	return t === "Histogram" ? {
		time: a,
		value: e.value,
		color: e.color ? r(e.color) : void 0
	} : {
		time: a,
		value: e.value
	};
}
function Qi(e, t) {
	return e.flatMap((e) => e && e.time === t ? [e.value] : []);
}
function $i(e, t) {
	let n = t.seriesData.get(e);
	return n && "value" in n && typeof n.value == "number" ? n.value : null;
}
function ea(e, t) {
	return e.flatMap((e) => $i(e, t) ?? []);
}
function ta(e, t) {
	let { point: n } = t;
	if (!n || e.getPane().paneIndex() !== (t.paneIndex ?? 0)) return !1;
	let r = $i(e, t), i = r === null ? null : e.priceToCoordinate(r);
	return i !== null && Math.abs(i - n.y) <= 6;
}
// src/indicators/seriesData.ts
function na(e) {
	return (t) => e === void 0 || e === 100 ? t : x(t, e);
}
function ra(e, t) {
	let n = new Map(e.points.map((e) => [e.time, e.value]));
	return t.map((e) => {
		let t = n.get(e);
		return t === void 0 ? { time: C(e) } : {
			time: C(e),
			value: t
		};
	});
}
function ia(e, t, n) {
	return e.kind === "histogram" ? e.points.map((e) => ({
		...e,
		color: e.color ? t(e.color) : void 0,
		time: C(e.time)
	})) : n ? ra(e, n) : e.points.map((e) => ({
		time: C(e.time),
		value: e.value
	}));
}
// src/indicators/indicatorsFeature.ts
var aa = {
	type: "custom",
	formatter: Ot,
	minMove: .01
}, oa = class {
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
		return this.enabled ? (this.crosshair = e, Object.fromEntries(this.entries.map(({ indicator: t, series: n }) => [t.id, ea(n, e)]))) : {};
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
			n.tail = Ji(n.indicator, e, n.tail);
			let r = Xi(n.tail, t, () => this.compute(n.indicator));
			this.remember(n.indicator.id, r), this.writeLive(n, r, t.time);
		});
	}
	writeLive({ indicator: e, series: t }, n, r) {
		let i = na(e.opacity);
		n.forEach((n, a) => {
			let o = t[a], s = o && Zi(n, o.seriesType(), r, i, e.gaps === !0);
			o && s && o.update(s);
		});
	}
	remember(e, t) {
		let n = this.options.extensions.candles().at(-1)?.time;
		this.latest[e] = Qi(t, n);
	}
	onDoubleClick() {
		let e = this.crosshair, t = e?.point;
		if (!e || !t || this.options.tool() !== "cursor" || (e.paneIndex ?? 0) === 0 && (this.options.drawingAt(t.x, t.y) !== null || this.options.alertIdAt(t.y) !== null)) return !1;
		let n = e.hoveredInfo?.series, r = this.entries.find(({ series: t }) => t.some((t) => ta(t, e))) ?? this.entries.find(({ series: e }) => e.some((e) => e === n));
		return r ? (this.options.events().onIndicatorEdit?.(r.indicator.id), !0) : !1;
	}
	setOutputData(e, t) {
		this.remember(e.indicator.id, Yi(t));
		let n = na(e.indicator.opacity), r = this.gapTimes(e.indicator);
		t.forEach((t, i) => e.series[i]?.setData(ia(t, n, r)));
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
		let n = na(e.opacity), r = this.gapTimes(e), i = this.compute(e);
		return this.remember(e.id, Yi(i)), i.map((i, a) => {
			let o = this.addOutput(e, i, t);
			return o.setData(ia(i, n, r)), a === 0 && i.kind === "line" && this.addLevels(e, o), o;
		});
	}
	addOutput(e, t, n) {
		let r = na(e.opacity)(t.color), i = sa(e.id, t, n);
		return t.kind === "histogram" ? this.chart().addSeries(a, {
			...i,
			color: r
		}, n) : this.chart().addSeries(o, {
			...i,
			color: r,
			lineWidth: j(e.lineWidth ?? (t.thin ? 1 : 2)),
			lineStyle: U[e.dash ?? "solid"]
		}, n);
	}
	addLevels(e, t) {
		e.levels?.forEach((n) => t.createPriceLine({
			price: n,
			color: e.levelColor ?? this.options.levelColor(),
			lineStyle: U[e.levelDash ?? "dashed"],
			lineWidth: j(e.levelWidth ?? 1),
			axisLabelVisible: !1
		}));
	}
};
function sa(e, t, n) {
	let r = Ki(e, t);
	return {
		lastValueVisible: n > 0,
		priceLineVisible: !1,
		crosshairMarkerVisible: !1,
		...r ? { priceScaleId: r } : {},
		...qi(n, t) ? {} : { autoscaleInfoProvider: () => null },
		...n > 0 ? { priceFormat: aa } : {}
	};
}
// src/core/candleUpdates.ts
function ca(e, t) {
	let { tail: n, prepend: r } = at(e, t);
	return n ? t.length === e.length ? "tick" : "append" : r ? "prepend" : "reset";
}
// src/core/corePrimitives.ts
var la = (e, t) => x(e.weekend, t.weekendOpacity), ua = (e, t) => !e && De(t);
function da({ candles: e, timeframeSeconds: t, timeZone: n, skipWeekends: r }) {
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
var fa = class {
	series;
	weekends = new en();
	sessionBreaks = new rn();
	timeLabels = new Ye();
	futureTime = new pt();
	highLow;
	countdown = new ft();
	constructor(e) {
		this.series = e, this.highLow = new gt(e);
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
		let { labels: t, breaks: n, shaded: r } = da(e);
		this.timeLabels.update(t), this.countdown.update({ barSeconds: e.timeframeSeconds }), this.sessionBreaks.setBreaks(n.times, n.barSeconds, n.timeZone, n.skipWeekends), this.weekends.setTimes(r, e.timeframeSeconds, e.timeZone);
	}
	setRange(e) {
		this.highLow.setRange(e);
	}
	setFuturePoint(e) {
		this.futureTime.setPoint(e);
	}
	applyPalette(e, t, n) {
		this.sessionBreaks.update({ color: e.sessionBreak }), this.futureTime.setBackground(e.crosshairLabel), this.timeLabels.update({ gridColor: e.grid }), this.weekends.update({ color: la(e, n) }), this.highLow.setColor(n.highLowColor ?? e.highLow), this.countdown.update({
			up: t.up,
			down: t.down,
			fixed: e.lastPriceLine
		});
	}
	applyDisplay(e, t) {
		this.highLow.setMode(e.highLowRange), this.highLow.setLine(j(e.highLowWidth), U[e.highLowDash]), this.highLow.setColor(e.highLowColor ?? t.highLow), this.weekends.update({
			visible: e.weekends,
			color: la(t, e)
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
function pa(e) {
	return [...e].sort((e, t) => e.time - t.time).map((e) => ({
		...e,
		time: C(e.time)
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
}, ma = {
	footprint: 1,
	priceAlerts: 2,
	drawings: 3
}, ha = class {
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
function ga(e) {
	let t = !1;
	return () => {
		t || (t = !0, e());
	};
}
// src/core/coreChart.ts
var _a = () => ({
	down: new Q(),
	move: new Q(),
	up: new Q(),
	click: new Q(),
	dblclick: new Q()
});
function va(e, t) {
	let n = 0, r = e.length - 1, i = -1;
	for (; n <= r;) {
		let a = Math.floor((n + r) / 2);
		(e[a]?.time ?? 0) <= t ? (i = a, n = a + 1) : r = a - 1;
	}
	return i;
}
function ya(e, t) {
	let n = e[va(e, t)];
	return n?.time === t ? n : null;
}
function ba(e, t) {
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
function xa(e, t = {}) {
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
function Sa(e) {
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
		Ca(r, "pointerup", d),
		Ca(r, "pointercancel", c),
		...i ? [wa(i, "blur", c)] : [],
		$(t, "pointermove", (e) => l("move", e)),
		$(t, "pointerleave", () => e.pointerLeft()),
		$(t, "click", (e) => l("click", e)),
		$(t, "dblclick", f),
		Ca(r, "keydown", m),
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
function Ca(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
function wa(e, t, n) {
	return e.addEventListener(t, n), () => e.removeEventListener(t, n);
}
// src/core/priceLayer.ts
var Ta = class {
	chart;
	look;
	onSeriesChange;
	candleSeries;
	typeSeries = null;
	volume = null;
	primitives = new ha();
	roundPrices = new yt();
	roundPricesAttached = !1;
	heikinAshiTail = new gr();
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
		this.candleSeries.setData(e.map(W)), this.typeSeries?.setData(ar(t, e, this.colors())), this.volume?.setData(e.map((e) => rr(e, n)));
	}
	updateTail() {
		let { candles: e, chartType: t, palette: n } = this.look(), r = e.at(-1);
		r && (this.candleSeries.update(W(r)), this.volume?.update(rr(r, n)), this.typeSeries && _r(this.typeSeries, t, e, this.colors(), this.heikinAshiTail));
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
		this.candleSeries.applyOptions(vr(e, t, this.colors(), r));
		let i = yr(t, n.lastPriceLine);
		this.candleSeries.applyOptions(this.typeSeries || !r ? {
			priceLineVisible: !1,
			lastValueVisible: !1
		} : i), this.typeSeries?.applyOptions({
			...i,
			...br(e, t),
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
		this.typeSeries && hr(this.typeSeries, t, this.colors(), e), this.repaintVolume(), this.applyLook();
	}
	repaintVolume() {
		let { candles: e, palette: t } = this.look();
		this.volume?.setData(e.map((e) => rr(e, t)));
	}
	detach() {
		this.primitives.detachAll(), this.roundPricesAttached && this.candleSeries.detachPrimitive(this.roundPrices), this.roundPricesAttached = !1;
	}
	priceFormat() {
		let { precision: e } = this.look();
		return this.roundPricesAttached ? this.roundPrices.format(e) : Qe(e);
	}
	createTypeSeries() {
		let { candles: e, chartType: t } = this.look();
		if (nr(t)) return null;
		let n = pr(this.chart, t, this.colors(), e);
		return n.applyOptions({ priceFormat: this.priceFormat() }), n.setData(ar(t, e, this.colors())), n;
	}
	syncVolume() {
		let { volume: e, candles: t, palette: n } = this.look();
		e !== (this.volume !== null) && (this.volume ? (this.chart.removeSeries(this.volume), this.volume = null) : (this.volume = this.chart.addSeries(a, {
			priceScaleId: "volume",
			priceFormat: { type: "volume" },
			lastValueVisible: !1,
			priceLineVisible: !1
		}, 0), this.applyVolumeMargins(), this.volume.setData(t.map((e) => rr(e, n)))));
	}
}, Ea = {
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
}, Da = 30, Oa = 56, ka = "trade-chart", Aa = class {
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
	pointerHandlers = _a();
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
			...ue,
			...t.display
		}, this.texts = xa(de, t.texts), this.timeZone = t.timeZone ?? new Intl.DateTimeFormat().resolvedOptions().timeZone, this.timeframeSeconds = t.timeframeSeconds, this.precision = t.precision, this.chartType = t.chartType ?? "candles", this.features = {
			...Ea,
			...t.features
		}, this.chart = ba(e, this.display.marginRight), this.layer = new Ta(this.chart, () => this.priceLook(), (e) => this.seriesHandlers.emit(e)), this.core = new fa(this.layer.candleSeries), this.markers = d(this.layer.candleSeries, [], { autoScale: !1 }), this.watermark = this.createWatermark(), [this.extensions, this.alerts, this.drawings, this.indicators, this.compare, this.footprint] = this.createWiring(), this.setUp();
	}
	setCandles(e) {
		let t = this.candles, n = ca(t, e);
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
		this.texts = xa(this.texts, e), this.applyTexts(), this.drawings.refresh();
	}
	setTimeZone(e) {
		this.timeZone = e, this.setClock(), this.applyLocalization();
	}
	setTimeframe(e) {
		this.timeframeSeconds = e, this.setClock(), this.drawings.clearMeasure(), this.drawings.refresh(), this.chart.applyOptions({ timeScale: {
			timeVisible: e < w,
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
		this.markers.setMarkers(pa(e));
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
			lineWidth: j(e.width ?? 1),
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
		let n = Math.max(0, va(this.candles, e)), r = this.chart.timeScale().getVisibleLogicalRange(), i = r ? (r.to - r.from) / 2 : 50;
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
		let t = e === null ? void 0 : this.candles[va(this.candles, e)];
		t ? this.chart.setCrosshairPosition(t.close, C(t.time), this.layer.candleSeries) : this.chart.clearCrosshairPosition();
	}
	formatCrosshairTime(e, t = this.labelContext()) {
		return Dr(e, t);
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
				ve(e.time, this.labelZone()),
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
		].forEach((e) => e.clear()), this.chart.remove(), this.container.classList.remove(ka));
	}
	detachFeatures() {
		this.alerts.sync(!1), this.drawings.sync(!1), this.indicators.sync(!1), this.compare.sync(!1), this.footprint.sync(!1);
	}
	setUp() {
		this.container.classList.add(ka), this.input = this.listen(), this.core.attach(this.chart), this.layer.sync(), this.applyPalette(), this.applyDisplay(), this.syncFeatures(), this.layer.rebuild(), this.applyTexts(), this.setTimeframe(this.timeframeSeconds), this.setTimeZone(this.timeZone), this.syncWheel(), this.chart.subscribeCrosshairMove(this.onCrosshairMove), this.chart.timeScale().subscribeVisibleLogicalRangeChange(this.onRange);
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
			new oa({
				extensions: e,
				levelColor: () => this.palette.level,
				events: () => this.events,
				tool: () => this.tool,
				drawingAt: (e, t) => n.drawingAt(e, t),
				alertIdAt: (e) => t.alertIdAt(e)
			}),
			new Fi({
				extensions: e,
				events: () => this.events
			}),
			new Wi({
				extensions: this.rankedExtensions(e, ma.footprint),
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
		return new Rr({
			extensions: this.rankedExtensions(e, ma.priceAlerts),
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
		return new Ti({
			extensions: this.rankedExtensions(e, ma.drawings),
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
		return Sa({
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
		let t = !this.wheel || { ...Or };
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
			remove: ga(() => {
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
		return N(t.coordinateToTime(e) ?? void 0) ?? it(this.candles, t.coordinateToLogical(e) ?? void 0, this.timeframeSeconds, this.skipsWeekends());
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
		return ua(this.display.offSessionBars, this.timeframeSeconds);
	}
	applyPalette() {
		let e = this.palette;
		this.chart.applyOptions(Tr(e)), this.core.applyPalette(e, this.layer.colors(), this.display), this.layer.repaint(), this.renderWatermark();
	}
	applyDisplay() {
		let e = this.display;
		this.chart.applyOptions(wr(e)), this.core.applyDisplay(e, this.palette), this.applyScales(e), this.applyExtras(), this.layer.applyLook(), this.renderWatermark();
	}
	applyScales(e) {
		let t = this.chart.priceScale("right"), n = xr[e.scaleMode];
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
		this.chart.applyOptions({ localization: { timeFormatter: (t) => this.formatCrosshairTime(N(t) ?? 0, e) } });
	}
	renderWatermark() {
		let e = this.features.watermark;
		this.watermark.applyOptions({
			visible: this.display.watermark && e !== null,
			lines: [{
				text: e ?? "",
				color: this.palette.watermark,
				fontSize: Oa
			}]
		});
	}
	syncWheel() {
		this.features.wheelZoom !== (this.wheel !== null) && (this.wheel ? (this.wheel.detach(), this.wheel = null) : this.wheel = Fr(this.chart, {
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
		e && e.from < Da && this.candles.length > 0 && this.events.onNeedMore?.(), this.reportLatestVisible(e), this.core.setRange(e), this.compare.rangeChanged();
	};
	onCrosshairMove = (e) => {
		let t = this.indicators.crosshairMoved(e);
		this.compare.crosshairMoved(e), this.crosshairHandlers.emit(e), this.showFutureTime(e);
		let n = N(e.time);
		e.sourceEvent && n !== null && this.events.onCrosshairTime?.(n), n === null || !e.point ? this.emitLatest() : this.events.onCrosshair?.({
			candle: ya(this.candles, n),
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
		let i = O(n.time, r, this.timeframeSeconds, this.skipsWeekends());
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
function ja({ children: e }) {
	return /* @__PURE__ */ g("svg", {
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
function Ma() {
	return /* @__PURE__ */ _(ja, { children: [/* @__PURE__ */ g("path", { d: "M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0" }), /* @__PURE__ */ g("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})] });
}
function Na() {
	return /* @__PURE__ */ _(ja, { children: [
		/* @__PURE__ */ g("path", { d: "M10.73 5.08a10.74 10.74 0 0 1 11.2 6.57 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-1.44 2.49" }),
		/* @__PURE__ */ g("path", { d: "M14.08 14.16a3 3 0 0 1-4.24-4.24" }),
		/* @__PURE__ */ g("path", { d: "M17.48 17.5a10.75 10.75 0 0 1-15.42-5.15 1 1 0 0 1 0-.7 10.75 10.75 0 0 1 4.45-5.14" }),
		/* @__PURE__ */ g("path", { d: "m2 2 20 20" })
	] });
}
function Pa() {
	return /* @__PURE__ */ _(ja, { children: [/* @__PURE__ */ g("path", { d: "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" }), /* @__PURE__ */ g("circle", {
		cx: "12",
		cy: "12",
		r: "3"
	})] });
}
function Fa() {
	return /* @__PURE__ */ _(ja, { children: [/* @__PURE__ */ g("path", { d: "M18 6 6 18" }), /* @__PURE__ */ g("path", { d: "m6 6 12 12" })] });
}
// src/react/LegendRow.tsx
function Ia(e) {
	let t = e.hidden ? e.texts.show : e.texts.hide;
	return /* @__PURE__ */ g("button", {
		type: "button",
		className: "trade-chart-legend__action trade-chart-legend__eye",
		"aria-pressed": e.hidden,
		"aria-label": `${t}: ${e.fullName}`,
		title: t,
		onClick: e.onToggle,
		children: e.hidden ? /* @__PURE__ */ g(Na, {}) : /* @__PURE__ */ g(Ma, {})
	});
}
function La(e) {
	return /* @__PURE__ */ g("button", {
		type: "button",
		className: "trade-chart-legend__action",
		"aria-label": `${e.text}: ${e.fullName}`,
		title: e.title,
		onClick: e.onClick,
		children: e.children
	});
}
function Ra(e, t) {
	return e.map((e) => t === void 0 ? Ot(e) : e.toFixed(t)).join("  ");
}
function za(e) {
	let t = e.showParams ? e.fullName : e.name, n = e.hidden || void 0;
	if (!e.onEdit) return /* @__PURE__ */ g("span", {
		className: "trade-chart-legend__indicator-label",
		"data-hidden": n,
		children: t
	});
	let r = `${e.fullName} · ${e.texts.settings}`, i = e.variant === "volume";
	return /* @__PURE__ */ g("button", {
		type: "button",
		className: i ? "trade-chart-legend__volume-name" : "trade-chart-legend__indicator-name",
		"data-hidden": n,
		"aria-label": i ? r : e.fullName,
		title: r,
		onClick: e.onEdit,
		children: t
	});
}
function Ba(e) {
	return e.valueText === void 0 ? e.hidden || !e.showValues || !e.values?.length ? null : /* @__PURE__ */ g("span", {
		className: "trade-chart-legend__values",
		children: Ra(e.values, e.precision)
	}) : /* @__PURE__ */ g("span", {
		className: "trade-chart-legend__values",
		children: e.valueText
	});
}
function Va({ change: e }) {
	return /* @__PURE__ */ g("b", {
		className: "trade-chart-legend__values trade-chart-legend__change",
		"data-direction": e >= 0 ? "up" : "down",
		children: kt(e)
	});
}
function Ha(e) {
	let t = e.variant === "compare";
	return /* @__PURE__ */ _("li", {
		className: t ? "trade-chart-legend__indicator trade-chart-legend__compare" : "trade-chart-legend__indicator",
		"data-testid": t ? "compare-row" : void 0,
		children: [
			e.color !== void 0 && /* @__PURE__ */ g("svg", {
				className: "trade-chart-legend__swatch",
				width: "10",
				height: "10",
				viewBox: "0 0 10 10",
				"aria-hidden": "true",
				children: /* @__PURE__ */ g("circle", {
					cx: "5",
					cy: "5",
					r: "5",
					fill: e.color
				})
			}),
			/* @__PURE__ */ g(za, { ...e }),
			/* @__PURE__ */ g(Ia, {
				hidden: e.hidden,
				fullName: e.fullName,
				texts: e.texts,
				onToggle: e.onToggle
			}),
			/* @__PURE__ */ g(Ba, { ...e }),
			e.change !== void 0 && !e.hidden && /* @__PURE__ */ g(Va, { change: e.change }),
			e.onEdit && /* @__PURE__ */ g(La, {
				text: e.texts.settings,
				fullName: e.fullName,
				title: e.settingsTitle,
				onClick: e.onEdit,
				children: /* @__PURE__ */ g(Pa, {})
			}),
			/* @__PURE__ */ g(La, {
				text: e.texts.remove,
				fullName: e.fullName,
				title: e.removeTitle,
				onClick: e.onRemove,
				children: /* @__PURE__ */ g(Fa, {})
			})
		]
	});
}
// src/react/PaneHeader.tsx
function Ua(e) {
	let t = e.showParams ? e.fullName : e.name;
	return /* @__PURE__ */ _("div", {
		className: "chart__pane-head",
		"data-pane": e.pane,
		"data-hovered": e.hovered || void 0,
		children: [/* @__PURE__ */ g("button", {
			type: "button",
			className: "chart__pane-name",
			"data-testid": "pane-name",
			"aria-label": e.fullName,
			title: `${e.fullName} · ${e.texts.settings}`,
			onClick: e.onEdit,
			children: t
		}), /* @__PURE__ */ _("span", {
			className: "chart__pane-actions",
			children: [
				/* @__PURE__ */ g(Ia, {
					hidden: e.hidden,
					fullName: e.fullName,
					texts: e.texts,
					onToggle: e.onToggle
				}),
				e.onEdit && /* @__PURE__ */ g(La, {
					text: e.texts.settings,
					fullName: e.fullName,
					title: e.settingsTitle,
					onClick: e.onEdit,
					children: /* @__PURE__ */ g(Pa, {})
				}),
				/* @__PURE__ */ g(La, {
					text: e.texts.remove,
					fullName: e.fullName,
					title: e.removeTitle,
					onClick: e.onRemove,
					children: /* @__PURE__ */ g(Fa, {})
				})
			]
		})]
	});
}
// src/react/ChartLegend.tsx
var Wa = "-";
function Ga(e) {
	let t = e.value === void 0 ? Wa : e.value.toFixed(e.digits);
	return /* @__PURE__ */ _("span", { children: [
		e.label,
		" ",
		/* @__PURE__ */ g("b", { children: t })
	] });
}
function Ka({ candle: e, precision: t, texts: n, parts: r }) {
	let i = e ? e.close - e.open : 0, a = e?.open ? i / e.open * 100 : 0;
	return /* @__PURE__ */ _("div", {
		className: "trade-chart-legend__ohlc",
		"data-direction": i >= 0 ? "up" : "down",
		children: [
			r.ohlc && /* @__PURE__ */ _(te, { children: [
				/* @__PURE__ */ g(Ga, {
					label: n.open,
					value: e?.open,
					digits: t
				}),
				/* @__PURE__ */ g(Ga, {
					label: n.high,
					value: e?.high,
					digits: t
				}),
				/* @__PURE__ */ g(Ga, {
					label: n.low,
					value: e?.low,
					digits: t
				}),
				/* @__PURE__ */ g(Ga, {
					label: n.close,
					value: e?.close,
					digits: t
				})
			] }),
			r.change && /* @__PURE__ */ g("b", { children: e ? kt(a) : Wa }),
			r.volume && /* @__PURE__ */ _("span", { children: [
				n.volume,
				" ",
				/* @__PURE__ */ g("b", { children: e ? Ot(e.volume) : Wa })
			] })
		]
	});
}
var qa = {
	ohlc: !0,
	change: !0,
	volume: !0
};
function Ja(e) {
	let t = {
		...qa,
		...e.parts
	};
	return !e.candle || !(t.ohlc || t.change || t.volume) ? null : /* @__PURE__ */ g(Ka, {
		candle: e.candle,
		precision: e.precision,
		texts: e.texts,
		parts: t
	});
}
function Ya(e) {
	return e.title === void 0 && e.instrument === void 0 ? null : /* @__PURE__ */ _("div", {
		className: "trade-chart-legend__title",
		children: [e.title !== void 0 && /* @__PURE__ */ g("strong", { children: e.title }), e.instrument !== void 0 && /* @__PURE__ */ _("span", {
			className: "trade-chart-legend__instrument",
			children: ["· ", e.instrument]
		})]
	});
}
function Xa(e) {
	let { children: t } = e;
	return t == null || t === "" || typeof t == "boolean" ? null : /* @__PURE__ */ g("div", {
		className: "trade-chart-legend__extra",
		children: t
	});
}
function Za(e) {
	let { collapsed: t } = e, n = e.rowCount ?? 0, r = n > 0 ? `${e.texts.expand} (${n})` : e.texts.expand, i = t ? r : e.texts.collapse;
	return /* @__PURE__ */ _("div", {
		className: "trade-chart-legend",
		children: [
			/* @__PURE__ */ _("div", {
				className: "trade-chart-legend__head",
				children: [
					/* @__PURE__ */ g(Ya, {
						title: e.title,
						instrument: e.instrument
					}),
					!t && /* @__PURE__ */ g(Ka, {
						candle: e.info.candle ?? e.last,
						precision: e.precision,
						texts: e.texts,
						parts: {
							...qa,
							...e.parts
						}
					}),
					!t && /* @__PURE__ */ g(Xa, { children: e.extra }),
					/* @__PURE__ */ g("button", {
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
function Qa(e) {
	return e.volumeValue ? e.options.volume ?? "off" : "off";
}
function $a(e, t) {
	return e && (() => e(t));
}
function eo(e) {
	return e.compare.length === 0 ? null : /* @__PURE__ */ g("ul", {
		className: "trade-chart-legend__indicators trade-chart-legend__compares",
		children: e.compare.map((t) => /* @__PURE__ */ g(Ha, {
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
function to(e) {
	let { options: t, texts: n } = e, r = t.showIndicatorValues ?? !0, i = t.showIndicatorParams ?? !0, a = Qa(e), o = e.info.candle ?? e.last;
	return /* @__PURE__ */ _("ul", {
		className: "trade-chart-legend__indicators",
		children: [a !== "off" && /* @__PURE__ */ g(Ha, {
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
		}), e.indicators.map((t) => /* @__PURE__ */ g(Ha, {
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
			onEdit: $a(e.onIndicatorEdit, t.id),
			onRemove: () => e.onIndicatorRemove?.(t.id)
		}, t.id))]
	});
}
function no(e) {
	let t = Qa(e), n = e.indicators.length + (t === "off" ? 0 : 1);
	return /* @__PURE__ */ g(Za, {
		info: e.info,
		last: e.last,
		precision: e.precision,
		texts: e.texts,
		title: e.options.title,
		instrument: e.options.instrument,
		collapsed: e.collapsed,
		onToggle: e.onCollapse,
		compareRows: /* @__PURE__ */ g(eo, { ...e }),
		rows: n > 0 ? /* @__PURE__ */ g(to, { ...e }) : void 0,
		rowCount: n,
		parts: { volume: e.volumeValue },
		extra: e.options.extra?.((e.info.candle ?? e.last)?.time ?? null)
	});
}
// src/react/dynamicStyle.ts
function ro() {
	if (!(typeof document < "u" && typeof CSSStyleSheet < "u" && Array.isArray(document.adoptedStyleSheets))) return { set: () => void 0 };
	let e = new CSSStyleSheet();
	return { set: (t) => {
		e.replaceSync(t), t === "" ? document.adoptedStyleSheets = document.adoptedStyleSheets.filter((t) => t !== e) : document.adoptedStyleSheets.includes(e) || (document.adoptedStyleSheets = [...document.adoptedStyleSheets, e]);
	} };
}
// src/react/usePaneBoxes.ts
var io = 4;
function ao(e, t, n, r) {
	let [i, a] = y([]);
	return v(() => {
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
function oo(e, t, n, r) {
	let i = ao(e, t, n, r), [a, o] = y(null), s = ne(), [c] = y(ro);
	return v(() => {
		c.set(i.map((e, t) => `.trade-chart-host[data-chart-id="${s}"] .chart__pane-head[data-pane="${t}"] { top: ${e.top + io}px; }`).join("\n"));
	}, [
		c,
		i,
		s
	]), v(() => () => c.set(""), [c]), {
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
function so(e, t) {
	return e.length === t.length && e.every((e, n) => Object.is(e, t[n]));
}
function co(e) {
	let [t, n] = y(e);
	return t === e || so(t, e) ? t : (n(e), e);
}
// src/react/useTradeChart.ts
var lo = {
	candle: null,
	time: null,
	indicatorValues: {}
}, uo = Object.freeze([]), fo = Object.freeze([]), po = Object.freeze([]), mo = Object.freeze([]), ho = Object.freeze([]), go = Object.freeze([]), _o = Object.freeze([]), vo = Object.freeze({});
function yo(e) {
	return e === void 0 || e === "dark" ? se.dark : e === "light" ? se.light : e;
}
function bo(e, t) {
	return xo(e, t).info;
}
function xo(e, t) {
	let [n, r] = y(lo), [i, a] = y(vo), [o, s] = y(null), c = re(t);
	return c.current = t, v(() => {
		let t = e.current;
		if (!t) return;
		let n = c.current, i = new Aa(t, {
			palette: yo(n.theme),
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
	}, [e]), So(o, t), {
		info: n,
		core: o,
		compareChanges: i
	};
}
function So(e, t) {
	v(() => e?.setPalette(yo(t.theme)), [e, t.theme]), v(() => {
		t.timeZone !== void 0 && e?.setTimeZone(t.timeZone);
	}, [e, t.timeZone]), v(() => e?.setTimeframe(t.timeframe), [e, t.timeframe]), v(() => e?.setPrecision(t.precision), [e, t.precision]), v(() => {
		t.chartType !== void 0 && e?.setChartType(t.chartType);
	}, [e, t.chartType]), v(() => {
		t.display && e?.setDisplay(t.display);
	}, [e, t.display]), v(() => {
		t.texts && e?.setTexts(t.texts);
	}, [e, t.texts]), v(() => {
		t.features && e?.setFeatures(t.features);
	}, [e, t.features]), v(() => e?.setMarkers(t.markers ?? po), [e, t.markers]), v(() => e?.setPriceLines(t.priceLines ?? mo), [e, t.priceLines]), To(e, t), Co(e, t), wo(e, t), v(() => e?.setPriceVisible(t.priceVisible ?? !0), [e, t.priceVisible]), v(() => e?.setCandles(t.candles), [e, t.candles]);
}
function Co(e, t) {
	v(() => e?.setDrawings(t.drawings ?? fo), [e, t.drawings]), v(() => e?.setSelectedDrawing(t.selectedDrawingId ?? null), [e, t.selectedDrawingId]), v(() => e?.setTool(t.tool ?? "cursor"), [e, t.tool]);
}
function wo(e, t) {
	let n = co(t.indicators ?? ho), r = co(t.compare ?? go);
	v(() => e?.setIndicators(n), [e, n]), v(() => e?.setCompare(r), [e, r]);
	let i = co(t.footprint ?? _o);
	v(() => e?.setFootprint(i), [e, i]);
}
function To(e, t) {
	v(() => e?.setAlerts(t.alerts ?? uo), [e, t.alerts]), v(() => e?.setSelectedAlert(t.selectedAlertId ?? null), [e, t.selectedAlertId]);
}
// src/react/TradeChart.tsx
var Eo = Object.freeze([]), Do = Object.freeze([]);
function Oo(e) {
	return e.filter((e) => !e.hidden && e.placement === "pane");
}
function ko(e) {
	let { props: t, texts: n } = e, r = t.legend !== !1 && (t.legend?.showIndicatorParams ?? !0);
	return e.indicators.slice(0, e.tops).map((i, a) => /* @__PURE__ */ g(Ua, {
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
function Ao(e) {
	return e.ariaLabel === void 0 ? {} : {
		role: "group",
		"aria-label": e.ariaLabel,
		"aria-describedby": e.ariaDescribedBy
	};
}
function jo(e, t) {
	v(() => {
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
function Mo(e) {
	let t = re(null), [n, r] = y(!1), { info: i, core: a, compareChanges: o } = xo(t, e), { candles: s, legend: c } = e;
	jo(t, e.ariaLabel !== void 0);
	let l = co(e.indicators ?? Eo), u = {
		...Ea,
		...e.features
	}, d = u.indicators ? Oo(l) : Eo, f = oo(a, t, l, d.length), p = {
		...de.legend,
		...e.texts?.legend
	}, m = (c && c.collapsed) ?? n, h = () => {
		r(!m), e.onLegendCollapse?.(!m);
	};
	return /* @__PURE__ */ _("div", {
		className: ["trade-chart-host", e.className].filter(Boolean).join(" "),
		"data-chart-id": f.chartId,
		onMouseMove: (e) => f.onPointer(e.clientY),
		onMouseLeave: () => f.onPointer(null),
		children: [
			/* @__PURE__ */ g("div", {
				ref: t,
				className: "trade-chart-host__canvas",
				...Ao(e)
			}),
			c !== !1 && /* @__PURE__ */ g(no, {
				...e,
				options: c ?? {},
				info: i,
				last: s.at(-1) ?? null,
				precision: e.precision,
				texts: p,
				indicators: l,
				compare: e.compare ?? Do,
				compareChanges: o,
				collapsed: m,
				onCollapse: h,
				volumeValue: u.volume
			}),
			/* @__PURE__ */ g(ko, {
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
var No = "0.0.18";
export { sn as BARS_MODES, gn as BRUSH_TOLERANCE, ft as BarCountdownPrimitive, se as CHART_PALETTES, Tt as CHART_TYPES, wt as CHART_TYPE_GROUPS, Za as ChartLegend, ee as DARK_ALERT_COLORS, ue as DEFAULT_DISPLAY, Ea as DEFAULT_FEATURES, de as DEFAULT_TEXTS, un as DRAWING_KINDS, hn as FIB_EXTENSION_LEVELS, mn as FIB_LEVELS, Xe as FIGURE_SPACE, ln as FIXED_COLOR_KINDS, pn as FONT_SIZES, Rt as FUTURE_SHARE, pt as FutureTimeLabel, le as HIGH_LOW_RANGES, gt as HighLowLines, R as KIND_SPECS, m as LIGHT_ALERT_COLORS, dn as LINE_DASHES, fn as LINE_WIDTHS, Ha as LegendRow, Ja as LegendValues, Sr as MARGIN_UNIT_PX, It as MAX_WHEEL_STEP, Lt as MIN_VISIBLE_BARS, G as OPENING_BAR_SPACING, cn as OWN_COLOR_KINDS, _n as PATH_MIN_POINTS, Nn as PATTERN_MIN_BARS, Hn as POSITION_BARS, Ua as PaneHeader, Ct as PriceZoom, yt as RoundPricesPrimitive, rn as SessionBreaksPrimitive, an as TEXT_ALIGNS, on as TEXT_POSITIONS, Ye as TimeLabels, Mo as TradeChart, Aa as TradeChartCore, h as UserPriceAlerts, No as VERSION, Or as WHEEL_HANDLE_SCALE, Ft as WHEEL_ZOOM, Pt as WHEEL_ZOOM_RATE, en as WeekendsPrimitive, be as applyDash, rt as averageClose, qn as averageRange, Me as barEnd, je as barStart, Ae as barsAfter, mt as barsInRange, at as candleUpdateKind, ca as candlesKind, Jt as clampRight, M as closedBarsOf, x as colorWithOpacity, Xn as constrainPoints, S as contrastText, Pn as copyBars, Nt as createCrosshairBus, Yt as cursorLogical, ye as dashPattern, xn as defaultStyle, Sn as dragPoints, it as extrapolateTime, Vn as flipPoints, ut as formatCountdown, ve as formatDateTime, Qn as formatDuration, F as formatSize, Mn as fractionalTime, Gt as futureLimit, bn as hasLineText, tn as hasSessionBreaks, Dt as heikinAshi, De as hidesWeekends, ht as highLow, Et as isChartType, yn as isDrawingKind, Ln as isLineMode, Kn as isPositionKind, L as isWeekend, dt as labelTextColor, he as localDayStart, Cn as logicalToTime, jt as logicalToX, Cr as marginForBars, Zn as measureStats, Bn as mirrorPoints, oe as mix, zn as moveByBars, nt as nextHeikinAshi, Ze as padPrice, Rn as placeBars, Jn as positionPoints, Yn as positionStats, vt as roundPrices, tt as sameClosedBars, Qe as scaleFormat, nn as sessionBreakIndexes, er as snapPrice, Ge as ticksKey, O as timeAfter, We as timeTicks, z as timeToLogical, N as timeToSeconds, j as toLineWidth, C as toTime, bo as useTradeChart, Wt as wheelIntent, Ut as wheelPixels, Qt as withoutWeekends, Mt as xToLogical, me as zoneOffsetSeconds, et as zoomPriceRange, qt as zoomSpan };
