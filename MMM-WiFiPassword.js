Module.register("MMM-WiFiPassword", {
	defaults: {
		qrSize: 125,
		colorDark: "#000",
		colorLight: "#fff",
		authType: "WPA", // WEP, WPA, NONE
		network: "REQUIRED", // Your Network ID
		password: "REQUIRED", // Your Network Password
		header: "Local WiFi Details", // Default heading
		hiddenId: false, // Whether your Network ID is hidden
		layoutVertical: true, // Whether to display in vertical (true), or horizontal (false) mode.
		showNetwork: true, // Display network name
		showPassword: true, // Display password
		showAuthType: true, // Dispay authentication type
		debug: false
	},

	start: function () {
		const type = String(this.config.authType).toUpperCase();
		this.auth = type === "WPA" || type === "WEP" ? type : "nopass";
		this.qrText = this.buildQrText();
	},

	// Special characters must be backslash-escaped in the WIFI: QR format.
	escapeQr: function (value) {
		return String(value).replace(/([\\;,:"])/g, "\\$1");
	},

	buildQrText: function () {
		return (
			"WIFI:" +
			"T:" + this.auth +
			";S:" + this.escapeQr(this.config.network) +
			(this.auth === "nopass" ? "" : ";P:" + this.escapeQr(this.config.password)) +
			";H:" + (this.config.hiddenId ? "true" : "false") +
			";;"
		);
	},

	textLine: function (className, label, value) {
		const p = document.createElement("p");
		p.className = "text " + className;
		const b = document.createElement("b");
		b.textContent = label + ": ";
		p.appendChild(b);
		p.appendChild(document.createTextNode(value));
		return p;
	},

	getDom: function () {
		const div = document.createElement("div");
		div.id = "WiFiPassword";
		div.className = "text";
		if (!this.config.layoutVertical) {
			div.style.height = this.config.qrSize + "px";
		}

		if (this.config.header) {
			const header = document.createElement("header");
			header.textContent = this.config.header;
			div.appendChild(header);
		}

		const qrDiv = document.createElement("div");
		qrDiv.id = "qrdiv";
		qrDiv.className = "qr-image " + (this.config.layoutVertical ? "layout-vertical" : "layout-horizontal");
		qrDiv.style.width = this.config.qrSize + "px";
		qrDiv.style.backgroundColor = this.config.colorLight;
		div.appendChild(qrDiv);

		const textDiv = document.createElement("div");
		textDiv.id = "textDiv";
		div.appendChild(textDiv);

		if (this.config.showNetwork) {
			textDiv.appendChild(this.textLine("network", this.translate("NETWORK"), this.config.network));
		}
		if (this.config.showPassword) {
			textDiv.appendChild(this.textLine("password", this.translate("PASSWORD"), this.config.password));
		}
		if (this.config.showAuthType) {
			textDiv.appendChild(this.textLine("network-type", this.translate("AUTH TYPE"), String(this.config.authType).toUpperCase()));
		}
		if (this.config.debug) {
			textDiv.appendChild(this.textLine("debug", "QR String", this.qrText));
		}

		return div;
	},

	getScripts: function () {
		return [
			"qrcode.min.js" // library that creates qrcode. Thanks to https://github.com/davidshimjs/qrcodejs
		];
	},

	getStyles: function () {
		return ["MMM-WiFiPassword.css"];
	},

	getTranslations: function () {
		return {
			en: "translations/en.json",
			nb: "translations/nb.json"
		};
	},

	notificationReceived: function (notification) {
		switch (notification) {
			case "MODULE_DOM_CREATED": {
				const qrDiv = document.getElementById("qrdiv");
				new QRCode(qrDiv, {
					text: this.qrText,
					width: this.config.qrSize,
					height: this.config.qrSize,
					colorDark: this.config.colorDark,
					colorLight: this.config.colorLight,
					correctLevel: QRCode.CorrectLevel.H
				});
				break;
			}

			case "WIFIPASSWORD_MODAL": {
				const fetchQrCode = document.getElementById("qrdiv").innerHTML;
				this.sendNotification("OPEN_MODAL", {
					template: "WifiPasswordModal.njk",
					data: {
						// Send config as data input to template
						layoutVertical: this.config.layoutVertical,
						qrSize: this.config.qrSize,
						header: this.config.header,
						colorLight: this.config.colorLight,
						network: this.config.network,
						password: this.config.password,
						authType: this.config.authType,
						showNetwork: this.config.showNetwork,
						showPassword: this.config.showPassword,
						showAuthType: this.config.showAuthType,
						debug: this.config.debug,
						qrText: this.qrText,
						// Send actual content
						content: fetchQrCode
					}
				});
				break;
			}
		}
	}
});
