import mkcert from "mkcert";
import fs from "fs";

async function create() {
  try {
    // 1. Create CA
    const ca = await mkcert.createCA({
      organization: "Local CA",
      countryCode: "US",
      state: "State",
      locality: "City",
      validityDays: 365
    });

    // 2. Create Certificate (Notice `ca: ca` here!)
    const cert = await mkcert.createCert({
      domains: ["localhost", "127.0.0.1"],
      validityDays: 365,
      ca: ca // <--- This fixes the error!
    });

    // Ensure certs directory exists
    if (!fs.existsSync("certs")) {
      fs.mkdirSync("certs", { recursive: true });
    }

    fs.writeFileSync("certs/key.pem", cert.key);
    fs.writeFileSync("certs/cert.pem", cert.cert);

    console.log("🎉 Certificates successfully created inside the certs folder!");
  } catch (err) {
    console.error("❌ Failed to create certificates:", err);
  }
}

create();