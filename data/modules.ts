// Your module library lives here. Edit this file to change what the site shows.
//
// To add a module:
//   1. Make its two images with:  python tools/make_sprites.py photo.jpg my-id
//      (this creates public/modules/my-id.jpg and public/modules/my-id-pixel.png)
//   2. Add an entry to the `modules` list below, using the same id.
//
// qty and location are placeholders: set them to what is really in your drawers.

export type Category =
  | "boards"
  | "wireless"
  | "displays"
  | "storage"
  | "audio"
  | "power"
  | "inputs";

// "high"  = identified from text printed on the board
// "check" = best guess, you should confirm it
export type Confidence = "high" | "check";

export interface Module {
  id: string;
  name: string;
  category: Category;
  qty: number;
  location: string | null;
  confidence: Confidence;
  summary: string;
  facts: string[];
  seenOn: string;
  imageUrl?: string; // where the photo lives; default is /modules/<id>.jpg
}

export const categories: { id: Category; label: string }[] = [
  { id: "boards", label: "boards" },
  { id: "wireless", label: "wireless" },
  { id: "displays", label: "displays" },
  { id: "storage", label: "storage" },
  { id: "audio", label: "audio" },
  { id: "power", label: "power" },
  { id: "inputs", label: "inputs" },
];

export const modules: Module[] = [
  {
    id: "esp32-devkit",
    name: "ESP32 DevKit board",
    category: "boards",
    qty: 1,
    location: null,
    confidence: "high",
    summary:
      "A microcontroller board with built-in Wi-Fi and Bluetooth. It is usually the brain of a project, and you program it over the USB port.",
    facts: [
      "Runs on 3.3 V logic, so don't connect 5 V signals straight to its pins",
      "Powered and programmed over USB",
      "Dual-core processor with Wi-Fi and Bluetooth built in",
    ],
    seenOn:
      "“ESP-32” is printed on the metal shield. A USB port and a red power LED are visible.",
  },
  {
    id: "a7670c",
    name: "SIMCom A7670C 4G module",
    category: "wireless",
    qty: 1,
    location: null,
    confidence: "high",
    summary:
      "A 4G (LTE Cat-1) cellular module on a breakout board. With a SIM card and an antenna it lets a project send SMS and connect to the internet.",
    facts: [
      "Needs a SIM card and the antenna on the small u.FL connector",
      "Talks to a microcontroller over serial (TXD and RXD pins)",
      "Can draw short, strong bursts of current, so give it a solid power supply",
    ],
    seenOn:
      "“A7670C” and the SIMCom logo are printed on the module, and a red power LED is lit.",
  },
  {
    id: "neo6m-gps",
    name: "NEO-6M GPS module",
    category: "wireless",
    qty: 1,
    location: null,
    confidence: "high",
    summary:
      "A GPS receiver that reports position, speed and time as text over a serial connection. A ceramic patch antenna plugs in through a small u.FL cable.",
    facts: [
      "Needs a clear view of the sky. A first fix can take minutes, and often won't happen indoors",
      "Four pins: VCC, RX, TX, GND",
      "Sends standard NMEA text, which most GPS libraries can read",
    ],
    seenOn:
      "“NEO-6M” is printed on the u-blox chip. The board is marked HW-248 and GPS6MV2.",
  },
  {
    id: "tft-18",
    name: "1.8 inch TFT display",
    category: "displays",
    qty: 1,
    location: null,
    confidence: "check",
    summary:
      "A small colour screen driven over SPI. The 1.8 inch size is commonly based on the ST7735 chip, but the photo doesn't show a chip marking.",
    facts: [
      "Commonly 128×160 pixels if it is the ST7735 version",
      "Check the back of the board for the driver chip before choosing a library",
      "8-pin header along the top edge: power, backlight and SPI signals",
    ],
    seenOn: "Red 1.8 inch panel with an 8-pin header. No readable chip name.",
  },
  {
    id: "microsd-hw125",
    name: "microSD module (HW-125)",
    category: "storage",
    qty: 1,
    location: null,
    confidence: "high",
    summary:
      "Reads and writes microSD cards over SPI. Useful for logging data, or for storing audio and images.",
    facts: [
      "SPI interface on a 6-pin header",
      "Look up the supply voltage (3.3 V or 5 V) of your exact board before wiring power",
      "Format cards as FAT32 for most Arduino and ESP32 libraries",
    ],
    seenOn: "“HW-125” is printed on the board, next to the microSD slot.",
  },
  {
    id: "max9814-mic",
    name: "MAX9814 microphone amplifier",
    category: "audio",
    qty: 1,
    location: null,
    confidence: "high",
    summary:
      "An electret microphone with an automatic-gain amplifier. It outputs an analog audio signal that your board can read.",
    facts: [
      "The Gain pin sets 60 dB (left open), 50 dB (to GND) or 40 dB (to Vdd), as printed on the board",
      "The output sits around 1.25 V DC, which is also printed on the board",
      "Pins: GND, Vdd, Gain, Out, AR",
    ],
    seenOn:
      "Purple board with a microphone capsule. Gain and output notes are printed on it.",
  },
  {
    id: "max98357a-amp",
    name: "MAX98357A I2S amplifier",
    category: "audio",
    qty: 1,
    location: null,
    confidence: "high",
    summary:
      "A small amplifier that takes digital I2S audio and drives a speaker directly, with no separate DAC needed.",
    facts: [
      "Mono class-D amplifier",
      "Connects with I2S pins: DIN for data, plus clock and word-select",
      "Wire a small speaker straight to its output pads",
    ],
    seenOn:
      "“MAX 98357A I2S Amp” is printed on the purple board, with DIN and SD pin labels.",
  },
  {
    id: "hw131-power",
    name: "Breadboard power supply (HW-131)",
    category: "power",
    qty: 1,
    location: null,
    confidence: "high",
    summary:
      "A module that plugs onto a breadboard's power rails and turns USB or DC-jack power into 3.3 V or 5 V.",
    facts: [
      "Each rail has a jumper to choose 3.3 V or 5 V",
      "Power in from USB or the DC barrel jack, with an on/off switch and a green LED",
      "Check both jumpers match what your parts need before switching on",
    ],
    seenOn:
      "“HW-131” is printed on the board, with a USB port, a DC-in jack and 3.3 V / 5 V jumpers.",
  },
  {
    id: "boost-usb",
    name: "USB boost converter",
    category: "power",
    qty: 1,
    location: null,
    confidence: "check",
    summary:
      "A small DC-DC step-up board with an inductor, a blue trimmer and a micro-USB port. It looks like a boost converter, but no part number is readable in the photo.",
    facts: [
      "Check the chip marking and the IN / OUT labels before powering anything from it",
      "Only turn the trimmer while measuring the output with a multimeter",
      "Set the output voltage before connecting a project",
    ],
    seenOn:
      "Blue board with a micro-USB port, an inductor and a trimmer. No readable part number.",
  },
];

export function getModule(id: string): Module | undefined {
  return modules.find((m) => m.id === id);
}

export function categoryLabel(id: Category): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}
