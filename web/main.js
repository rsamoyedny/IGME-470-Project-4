import { setupSerialConnection } from "https://unpkg.com/simple-web-serial@1.4.1/dist/index.esm.mjs";

const connection = setupSerialConnection({
    requestAccessOnPageLoad: true
    // requestAccessOnPageLoad: false
});

const STATE = {
    WAITING: 0,
    RUNNING: 1,
    END: 2
}

let state = STATE.WAITING;
const threshold = 0.05;

// elements and thier values
const stagelights = document.querySelector('stagelights');

const powerElem = document.querySelector('power');

const dialElem = document.querySelector('dial');
const desiredDial = Math.random();
let dialValue = 0;

const sliderElem = document.querySelector('slider');
const desiredSlider = Math.random();
let sliderValue = 0;

const numberElem = document.querySelector('number');
const desiredNumber =
    Math.floor(Math.random() * 3 + 1) * 1000 +
    Math.floor(Math.random() * 3 + 1) * 100 +
    Math.floor(Math.random() * 3 + 1) * 10 +
    Math.floor(Math.random() * 3 + 1);
let numberValue = 0;

let start;
const loop = (now) => {
    if (start === undefined) start = now;
    const dt = now - start;

    if (state === STATE.RUNNING) {

    }


    requestAnimationFrame(loop)
};

const keypadBtnDown = (btnNum) => {
    numberValue = (numberValue * 10 + btnNum) % 10000;
    numberElem.innerHTML = ("" + numberValue).padStart(4, "0");
};

const finalBtnDown = () => {
    const dialMin = desiredDial - threshold;
    const dialMax = desiredDial + threshold;
    const sliderMin = desiredSlider - threshold;
    const sliderMax = desiredSlider + threshold;

    if ( numberValue === desiredNumber &&
        dialValue > dialMin && dialValue < dialMax &&
        sliderValue > sliderMin && slider < sliderMax ) {
        // put what happens when correct values
        console.log("correct");
    }
    else {
        // put what happens when an incorrect value
        console.log("wrong");
    }
};

const init = () => {
    connection.on('EVENT-BTN-DOWN-1', () => { keypadBtnDown(1); });
    connection.on('EVENT-BTN-DOWN-2', () => { keypadBtnDown(2); });
    connection.on('EVENT-BTN-DOWN-3', () => { keypadBtnDown(3); });

    connection.on('EVENT-BTN-DOWN-FINAL', finalBtnDown);

    connection.on('EVENT-SLIDER-CHANGED', v => {
        sliderValue = v / 1023
        sliderElem.style.setProperty('--value', sliderValue)
        console.log(v);
    })

    connection.on('EVENT-DIAL-CHANGED', v => {
        dialValue = v / 1023
        dialElem.style.setProperty('--value', dialValue)
    })

    connection.on('EVENT-SWITCH-CHANGED', v => {
        if (v == false) {
            // turn off lights, reset?
            state == STATE.WAITING;
        } else {
            if (state == STATE.WAITING) {
                // TURN ON THE LIGHTS N SHIT
                state = state.RUNNING;
                powerElem.setAttribute('on', true);
                stagelights.setAttribute('on', true);
                sliderElem.style.setProperty('--target', Math.random());
            }
        }
    })

    state = STATE.RUNNING;
    powerElem.setAttribute('on', true);
    stagelights.setAttribute('on', true);
    sliderElem.style.setProperty('--target', Math.random());

    requestAnimationFrame(loop)
};

init()