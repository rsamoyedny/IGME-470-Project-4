import { setupSerialConnection } from "https://unpkg.com/simple-web-serial@1.4.1/dist/index.esm.mjs";

const LINKS = [
    // 'https://google.com',
    "https://www.instagram.com/reels/",
    "https://www.google.com/search?q=men+kissing&udm=2",
    "https://www.youtube.com/shorts/",
    "http://23.25.52.58/mjpg/video.mjpg",
    "https://tenor.com/search/explosion-gifs",
    "https://c.tenor.com/IXjkWPSMxFIAAAAd/tenor.gif",
]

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
const threshold = 0.03;

// elements and their values
const stagelights = document.querySelector('stagelights');

const powerElem = document.querySelector('power');

const dialElem = document.querySelector('dial');
const desiredDial = Math.random();
let dialValue = 0;

const sliderElem = document.querySelector('slider');
const desiredSlider = Math.random();
let sliderValue = 0;

const numberElem = document.querySelector('number');
const desiredNumber = 213;
    // Math.floor(Math.random() * 3 + 1) * 100 +
    // Math.floor(Math.random() * 3 + 1) * 10 +
    // Math.floor(Math.random() * 3 + 1);
let numberValue = 0;
console.log(desiredNumber);

let start;
const loop = (now) => {
    if (start === undefined) start = now;
    const dt = now - start;

    if (state === STATE.RUNNING) {

    }


    requestAnimationFrame(loop)
};

const keypadBtnDown = (btnNum) => {
    numberValue = (numberValue * 10 + btnNum) % 1000;
    numberElem.innerHTML = ("" + numberValue).padStart(3, "0");
};

const finalBtnDown = () => {
    const sliderMin = desiredSlider - threshold;
    const sliderMax = desiredSlider + threshold;

    console.log(desiredDial, dialValue);
    console.log(desiredNumber, numberValue);
    console.log(desiredSlider, sliderValue);

    // window.open(LINKS[Math.floor(LINKS.length * Math.random())]);

    if (numberValue === desiredNumber &&
        (
            Math.abs(dialValue - desiredDial) < threshold ||
            Math.abs(dialValue - desiredDial - 1) < threshold ||
            Math.abs(dialValue - desiredDial + 1) < threshold
        ) &&
        sliderValue > sliderMin && sliderValue < sliderMax) {
        // put what happens when correct values
        window.open(LINKS[Math.floor(LINKS.length * Math.random())]);
    }
    else {
        // put what happens when an incorrect value
    }
};

const init = () => {
    connection.on('EVENT-BTN-DOWN-1', () => { keypadBtnDown(1); });
    connection.on('EVENT-BTN-DOWN-2', () => { keypadBtnDown(2); });
    connection.on('EVENT-BTN-DOWN-3', () => { keypadBtnDown(3); });

    connection.on('EVENT-BTN-DOWN-FINAL', finalBtnDown);

    connection.on('EVENT-SLIDER-CHANGED', v => {
        sliderValue = 1 - (v / 1023)
        sliderElem.style.setProperty('--value', sliderValue)
    })

    connection.on('EVENT-DIAL-CHANGED', v => {
        dialValue = v / 1023
        dialElem.style.setProperty('--value', dialValue)
    })

    connection.on('EVENT-SWITCH-CHANGED', v => {
        console.log("switch - " + v);
        if (v == false) {
            // turn off lights, reset?
            state == STATE.WAITING;
            powerElem.setAttribute('on', false);
            stagelights.setAttribute('on', false);
            sliderElem.style.setProperty('--target', 0);
            dialElem.style.setProperty('--target', 0);
        } else {
            // TURN ON THE LIGHTS N SHIT
            state = STATE.RUNNING;
            powerElem.setAttribute('on', true);
            stagelights.setAttribute('on', true);
            sliderElem.style.setProperty('--target', desiredSlider);
            dialElem.style.setProperty('--target', desiredDial);
        }
    })

    sliderElem.style.setProperty('--target', 0);
    dialElem.style.setProperty('--target', 0);

    // state = STATE.RUNNING;
    // powerElem.setAttribute('on', true);
    // stagelights.setAttribute('on', true);
    // sliderElem.style.setProperty('--target', Math.random());

    requestAnimationFrame(loop)
};

init()