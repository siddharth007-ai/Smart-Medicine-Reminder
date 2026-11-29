# Smart Medicine Reminder — ESP32 + phone, no screen

**Group No. 2 · Sanjivani University Makerspace · FY B.Tech Mechanical Engineering**
Edition published by [Siddharth Pund](https://github.com/siddharth007-ai)

🌐 **Website:** https://siddharth007-ai.github.io/Smart-Medicine-Reminder/

Pages: [Home](https://siddharth007-ai.github.io/Smart-Medicine-Reminder/) · [Design](https://siddharth007-ai.github.io/Smart-Medicine-Reminder/design.html) · [Build](https://siddharth007-ai.github.io/Smart-Medicine-Reminder/build.html) · [Code](https://siddharth007-ai.github.io/Smart-Medicine-Reminder/code.html) · [Testing](https://siddharth007-ai.github.io/Smart-Medicine-Reminder/testing.html) · [Team](https://siddharth007-ai.github.io/Smart-Medicine-Reminder/team.html)

A small box that beeps when a dose is due and has an emergency button on the side. There is no display on the device. The ESP32 runs its own Wi-Fi hotspot, and the medicine name and daily reminder time are set from any phone browser at `192.168.4.1`. The enclosure was modelled in SOLIDWORKS and printed in PLA on a Bambu Lab A1 mini.

## ▶ Project working demo

[![Project working demo: set the reminder on the phone, the buzzer goes off at the set time, stopped at the box — click to watch](media/posters/medalarm-working-demo-play.jpg)](https://siddharth007-ai.github.io/Smart-Medicine-Reminder/#demo)

**[Watch the demo on the website](https://siddharth007-ai.github.io/Smart-Medicine-Reminder/#demo)** (34 s, turn the sound on) · [open the MP4](media/videos/medalarm-working-demo.mp4)

A reminder is saved from the phone at `192.168.4.1`, the buzzer goes off at the set time (0:19), and it is stopped at the box (0:30).

## Where the project stands

- ✅ Concept without a screen, parts and pin map
- ✅ Enclosure modelled in SOLIDWORKS and printed on the A1 mini (98.66 g PLA, 1 h 38 m)
- ✅ Wiring and soldering inside the enclosure
- 🔄 Firmware and phone testing in progress, so no results are claimed yet

## Poster

[![Project poster](poster/MedAlarm_Poster_preview.png)](poster/MedAlarm_Poster.pdf)

**[Download the poster (PDF, 36 × 24 in)](poster/MedAlarm_Poster.pdf)** · LaTeX source and details in [`poster/`](poster)

## Quick start

1. Open `firmware/medicine_alarm/medicine_alarm.ino` in the Arduino IDE (ESP32 board package, board *ESP32 Dev Module*) and upload it.
2. On your phone, join the Wi-Fi network `MedicineAlarm` (default password `MedAlarm123`; change it in the code).
3. Browse to `http://192.168.4.1`, press **Set device time**, then save the medicine name and reminder time.
4. When it beeps, press the stop button on the box or **Stop buzzer** on the phone.

## Wiring

| ESP32 pin | Connected to |
|---|---|
| GPIO 25 | Buzzer + |
| GPIO 26 | Stop button (other side to GND) |
| GPIO 27 | Emergency button (other side to GND) |
| GND | Buzzer −, both buttons |
| USB | 5 V power and programming |

## Folders

| Folder | Contents |
|---|---|
| `firmware/` | Arduino sketch |
| `cad/` | SOLIDWORKS parts and assembly, STEP, STL |
| `docs/` | Overview, parts list, wiring, 3D printing, test plan |
| `data/` | Blank test log |
| `media/` | Photos, project video, working demo video, preview image |
| `poster/` | Project poster: PDF, preview, LaTeX source, photo tiles |
| `assets/` | Website styles, scripts, three.js (MIT licence) for the 3D viewer |
| `*.html` | The website's six pages: Home, Design, Build, Code, Testing, Team |

## Team

Siddharth Pund · Pranav Shelke · Vivek Jadhav · Harshad Pagar. Project guide: Dr. Kiran Wakchaure.

> A reminder aid, not a medical device. Version 1 does not send SMS or call anyone when the emergency button is pressed.
