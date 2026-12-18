const { test } = require("node:test");
const assert = require("node:assert/strict");

let def;
global.Module = { register: (name, d) => { def = d; } };
require("../MMM-WiFiPassword.js");

function qrText(config) {
	const m = Object.create(def);
	m.config = Object.assign({}, def.defaults, config);
	m.start();
	return m.qrText;
}

test("plain WPA network", () => {
	assert.equal(qrText({ network: "Gjest", password: "hemmelig123" }), "WIFI:T:WPA;S:Gjest;P:hemmelig123;H:false;;");
});

test("special characters are escaped", () => {
	assert.equal(
		qrText({ network: String.raw`Hus;"Gjest"`, password: String.raw`a\b;c,d:e"f` }),
		String.raw`WIFI:T:WPA;S:Hus\;\"Gjest\";P:a\\b\;c\,d\:e\"f;H:false;;`
	);
});

test("open network has no password field", () => {
	assert.equal(qrText({ network: "Kafe", password: "ignored", authType: "none" }), "WIFI:T:nopass;S:Kafe;H:false;;");
});

test("hidden network flag", () => {
	assert.equal(qrText({ network: "Skjult", password: "x", hiddenId: true }), "WIFI:T:WPA;S:Skjult;P:x;H:true;;");
});
