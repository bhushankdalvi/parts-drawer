// Build guides for the projects pages. Hand-written content, kept short and
// honest: untested guides say so. A part can point at a module id you own.

export type GuidePart = { letter: string; label: string; moduleId?: string };
export type GuideStep = { title: string; body: string };

export interface Guide {
  id: string;
  title: string;
  difficulty: "easy" | "medium" | "creative";
  summary: string;
  tested: boolean;
  parts: GuidePart[];
  steps: GuideStep[];
}

export const guides: Guide[] = [
  {
    id: "parking-helper",
    title: "parking helper",
    difficulty: "easy",
    summary: "a distance sensor and a buzzer that beeps faster as you back up.",
    tested: false,
    parts: [
      { letter: "A", label: "ESP32 dev board", moduleId: "esp32-devkit" },
      { letter: "B", label: "HC-SR04 distance sensor" },
      { letter: "C", label: "buzzer" },
      { letter: "D", label: "breadboard, jumper wires, 1 kΩ and 2 kΩ resistors" },
    ],
    steps: [
      {
        title: "place the parts",
        body: "Seat A and B on the breadboard with the sensor facing outward. Keep USB unplugged.",
      },
      {
        title: "wire the sensor",
        body: "VCC to 5V (VIN), GND to GND, TRIG to GPIO 5.",
      },
      {
        title: "protect the echo pin",
        body: "ECHO outputs 5 V. Connect ECHO through 1 kΩ to GPIO 18, and connect GPIO 18 through 2 kΩ to GND.",
      },
      {
        title: "add the buzzer",
        body: "Use a low-current 3.3 V buzzer module: signal to GPIO 19, power to 3V3, GND to GND.",
      },
      {
        title: "upload and test",
        body: "Upload the code, then move your hand closer. The beeps should speed up.",
      },
    ],
  },
];

export function getGuide(id: string): Guide | undefined {
  return guides.find((g) => g.id === id);
}
