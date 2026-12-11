#include <Arduino_JSON.h>
#include <SimpleWebSerial.h>
SimpleWebSerial WebSerial;

// outputs
#define PIN_LED_0 9
#define PIN_LED_1 10
#define PIN_LED_2 11

/*
  0 to 255 - solid color
  < 1 - pulse rate in ms
*/
const int PINS_LED_COUNT = 3;
const int PINS_LED[] = { PIN_LED_0, PIN_LED_1, PIN_LED_2 };
int pulseState = -1000;
float LED_VAL_DIFF = 50;
float ledVals[] = { 0, 0, 0 };
float ledValsChange[] = { 0, 0, 0 };
int ledValsDirection[] = { 0, 0, 0 };

// inputs
#define PIN_BTN_1 1
#define PIN_BTN_2 2
#define PIN_BTN_3 3
#define PIN_BTN_FINAL A5
#define PIN_SWITCH A4
#define PIN_SLIDER A3
#define PIN_DIAL A2

const int PINS_BTN_COUNT = 4;
const int PINS_BTN[] = { PIN_BTN_1, PIN_BTN_2, PIN_BTN_3, PIN_BTN_FINAL };
int btnStates[] = { HIGH, HIGH, HIGH, HIGH };
int switchState = HIGH;
int sliderVal = 0;
int dialVal = 0;

int lastTimeStep = 0;

void setup() {
  Serial.begin(57600);
  WebSerial.on("EVENT-LED-STATE", changeLEDState);

  for (int i = 0; i < PINS_LED_COUNT; i++) {
    pinMode(PINS_LED[i], OUTPUT);
  }

  for (int i = 0; i < PINS_BTN_COUNT; i++) {
    pinMode(PINS_BTN[i], INPUT_PULLUP);
  }
  pinMode(PIN_SWITCH, INPUT_PULLUP);
  pinMode(PIN_SLIDER, INPUT);
  pinMode(PIN_DIAL, INPUT);

  switchState = digitalRead(PIN_SWITCH);
  sliderVal = analogRead(PIN_SLIDER);
  dialVal = analogRead(PIN_DIAL);

  sendSwitchChange(false);
  sendSliderChange(sliderVal);
  sendDialChange(dialVal);

  lastTimeStep = millis();
}

void loop() {
  // inputs
  // buttons
  for (int i = 0; i < PINS_BTN_COUNT; i++) {
    int newBtnState = digitalRead(PINS_BTN[i]);
    if (newBtnState == LOW && newBtnState != btnStates[i]) {
      sendButtonDown(PINS_BTN[i]);
    }
    btnStates[i] = newBtnState;
  }
  // switch
  int newSwitchState = digitalRead(PIN_SWITCH);
  if (newSwitchState != switchState) {
    sendSwitchChange(switchState == HIGH);
  }
  switchState = newSwitchState;
  // slider
  int newSliderVal = analogRead(PIN_SLIDER);
  if (newSliderVal != sliderVal) {
    sendSliderChange(newSliderVal);
  }
  sliderVal = newSliderVal;
  // dial
  int newDialVal = analogRead(PIN_DIAL);
  if (newDialVal != dialVal) {
    sendDialChange(newDialVal);
  }
  dialVal = newDialVal;

  // update
  WebSerial.check();
  int ts = millis();
  float dt = (ts - lastTimeStep) / 1000.0f;
  updateLED(dt);

  // draw
  drawLED();

  lastTimeStep = ts;
  delay(10);
}

void updateLED(float dt) {
  if (pulseState >= 0) {
    Serial.println("logged");
    for (int i = 0; i < PINS_LED_COUNT; i++) {
      ledVals[i] = pulseState;
      ledValsDirection[i] = 0;
      ledValsChange[i] = 0;
    }
    return;
  }

  float deltaVal = -255.0f / (pulseState / 1000.0f) * dt;
  for (int i = 0; i < PINS_LED_COUNT; i++) {
    if (i != 0 && ledValsChange[i - 1] < LED_VAL_DIFF) {
      break;
    }

    if (ledValsDirection[i] == 0) {
      ledValsDirection[i] = 1;
    }

    ledValsChange[i] += deltaVal;
    ledVals[i] += deltaVal * ledValsDirection[i];
    if (ledVals[i] > 255) {
      ledValsDirection[i] = -1;
      ledVals[i] -= 255 - ledVals[i];
    } else if (ledVals[i] < 0) {
      ledValsDirection[i] = 1;
      ledVals[i] -= ledVals[i];
    }
  }
}

void drawLED() {
  for (int i = 0; i < PINS_LED_COUNT; i++) {
    analogWrite(PINS_LED[i], (int)ledVals[i]);
  }
}

void changeLEDState(JSONVar intVal) {
  int newState = intVal;
  if (newState > 255) {
    return;
  }
  pulseState = newState;
}

void sendButtonDown(int pinNum) {
  switch (pinNum) {
    case PIN_BTN_1:
      sendButtonDown1();
      break;
    case PIN_BTN_2:
      sendButtonDown2();
      break;
    case PIN_BTN_3:
      sendButtonDown3();
      break;
    case PIN_BTN_FINAL:
      sendButtonDownFinal();
      break;
    default:
      return;
  }
}

void sendButtonDown1() {
  WebSerial.sendEvent("EVENT-BTN-DOWN-1");
}

void sendButtonDown2() {
  WebSerial.sendEvent("EVENT-BTN-DOWN-2");
}

void sendButtonDown3() {
  WebSerial.sendEvent("EVENT-BTN-DOWN-3");
}

void sendButtonDownFinal() {
  WebSerial.sendEvent("EVENT-BTN-DOWN-FINAL");
}

void sendSwitchChange(bool value) {
  WebSerial.send("EVENT-SWITCH-CHANGED", value);
}

void sendSliderChange(int value) {
  WebSerial.send("EVENT-SLIDER-CHANGED", value);
}

void sendDialChange(int value) {
  WebSerial.send("EVENT-DIAL-CHANGED", value);
}
