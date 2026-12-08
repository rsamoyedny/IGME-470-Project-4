#include <Arduino_JSON.h>
#include <SimpleWebSerial.h>
SimpleWebSerial WebSerial;

// outputs
#define PIN_LED_0 9
#define PIN_LED_1 10
#define PIN_LED_2 11

#define LED_STATE_OFF 0
#define LED_STATE_ON 1
#define LED_STATE_PULSE 2
int ledState = LED_STATE_OFF;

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
int sliderVal = 0;

void setup() {
  Serial.begin(57600);

  pinMode(PIN_LED_0, OUTPUT);
  pinMode(PIN_LED_1, OUTPUT);
  pinMode(PIN_LED_2, OUTPUT);

  for (int i = 0; i < PINS_BTN_COUNT; i++) {
    pinMode(PINS_BTN[i], INPUT_PULLUP);
  }
  pinMode(PIN_SWITCH, INPUT);
  pinMode(PIN_SLIDER, INPUT);
  pinMode(PIN_DIAL, INPUT);

  WebSerial.on("EVENT-LED-STATE", changeLEDState);
}

void changeLEDState(JSONVar newState) {
  int stateNum = newState;
  switch (stateNum) {
    case LED_STATE_OFF:
    case LED_STATE_ON:
    case LED_STATE_PULSE:
      ledState = stateNum;
    default:
      return;
  }
}

void loop() {
  // inputs
  // buttons
  for(int i = 0; i < PINS_BTN_COUNT; i++){
    int newBtnState = digitalRead(PINS_BTN[i]);
    if(newBtnState == LOW && newBtnState != btnStates[i]){
      sendButtonDown(PINS_BTN[i]);
    }
    btnStates[i] = newBtnState;
  }
  // switch
  // nothing yet
  // slider
  int newSliderVal = analogRead(PIN_SLIDER);
  if(newSliderVal != sliderVal){
    sendSliderChange(newSliderVal);
  }
  sliderVal = newSliderVal;
  // dial
  // nothing yet

  // update
  WebSerial.check();

  // draw
  // nothing yet

  delay(10);
}

void sendButtonDown(int pinNum) {
  String eventString = "EVENT-BTN-DOWN-";
  switch (pinNum) {
    case PIN_BTN_1:
      eventString += "1";
      break;
    case PIN_BTN_2:
      eventString += "2";
      break;
    case PIN_BTN_3:
      eventString += "3";
      break;
    case PIN_BTN_FINAL:
      eventString += "FINAL";
      break;
    default:
      return;
  }
  char eventName[eventString.length()];
  eventString.toCharArray(eventName, eventString.length());
  WebSerial.sendEvent(eventName);
}

void sendSliderChange(int value){
  WebSerial.send("EVENT-SLIDER-CHANGED", value);
}
