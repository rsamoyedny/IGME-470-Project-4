import { setupSerialConnection } from "https://unpkg.com/simple-web-serial@1.4.1/dist/index.esm.mjs";

const connection = setupSerialConnection({
    // requestAccessOnPageLoad: true
    requestAccessOnPageLoad: false
});

const STATE = {
    WAITING: 0,
    RUNNING: 1,
    END: 1
}

let state = STATE.WAITING;

// elements
const powerElem = document.querySelector('power');

const dialElem = document.querySelector('dial');
let dialValue = 0;

const sliderElem = document.querySelector('slider');
let sliderValue = 0;

const numbercodeElem = document.querySelector('numbercode');

const threshold = 0.05;

let start;
const loop = (now) => {
    if (start === undefined) start = now;
    const dt = now - start;

    if (state == STATE.RUNNING) {
        
    }


    requestAnimationFrame(loop)
};

const init = () => {
    connection.on('EVENT-SLIDER-CHANGED', v => {
        sliderValue = v / 1023
        sliderElem.style.setProperty('--value', sliderValue)
    })

    connection.on('EVENT-DIAL-CHANGED', v => {
        dialValue = v / 1023
        dialElem.style.setProperty('--value', dialValueValue)
    })

    connection.on('EVENT-SWITCH-CHANGED', v => {
        if (v == false) {
            // turn off lights, reset?
            state == STATE.WAITING;
        } else {
            if (state == STATE.WAITING) {
                // TURN ON THE LIGHTS N SHIT
                state = state.RUNNING;
            }
        }
    })

    requestAnimationFrame(loop)
};

init()