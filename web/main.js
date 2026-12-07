import { setupSerialConnection } from "https://unpkg.com/simple-web-serial@1.4.1/dist/index.esm.mjs";

const connection = setupSerialConnection({
    requestAccessOnPageLoad: true
});

