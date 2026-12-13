# README

## About

A small project to add a clock to my computer table.

Running on a Raspberry PI with a touchscreen.

![Image](https://github.com/user-attachments/assets/9fb1c0ed-0c5b-464e-b0ec-96681ddce6aa)

### Parts used if you wanted to replicate:
- Raspberry PI 3B+
- [BTT TFT50](https://biqu.equipment/products/bigtreetech-pi-tft43-v2-0-screen-board)
- [Raspberry Pi 3B+ with BTT TFT50 Screen Enclosure ](https://www.printables.com/model/810131-raspberry-pi-3b-with-btt-tft50-screen-enclosure-kl) (Had to modify a little bit with a file for my v1.2 screen)

The OS was set to launch the app on startup.

## Live Development

Install the Wails v3 CLI (`go install github.com/wailsapp/wails/v3/cmd/wails3@v3.0.0`; on Linux add `-tags gtk3`), then run `wails3 dev`
in the project directory. This runs a Vite development server with hot reload of your frontend changes.

## Building

To build a production binary, use `wails3 build` (output goes to `bin/`).
Pass `VERSION=x.y.z` to embed the version used by the self-updater, e.g. `wails3 build VERSION=0.1.6`.
On Linux (Raspberry Pi) build with `EXTRA_TAGS=gtk3`, which needs `libgtk-3-dev` and `libwebkit2gtk-4.1-dev`.
