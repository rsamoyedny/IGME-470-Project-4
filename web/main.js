import { setupSerialConnection } from "https://unpkg.com/simple-web-serial@1.4.1/dist/index.esm.mjs";

const connection = setupSerialConnection({
    // requestAccessOnPageLoad: true
    requestAccessOnPageLoad: false
});

// const STATE = {
//     WAITING: 0,
//     RUNNING: 1,
//     END: 1
// }

// let state = STATE.WAITING;

// elements
const powerElem = document.querySelector('power');
const dialElem = document.querySelector('dial');
const sliderElem = document.querySelector('slider');
const numbercodeElem = document.querySelector('numbercode');

let start;
const loop = (now) => {
    if (start === undefined) start = now;
    const dt = now - start;

    


    requestAnimationFrame(loop)
};

const init = () => {
    


    requestAnimationFrame(loop)
};

