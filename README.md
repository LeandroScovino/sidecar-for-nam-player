# Sidecar for the NAM Player

**Current version: Sidecar 2.25.1** (firmware `1.2.0_S2.25.1`) · [Changelog](CHANGELOG.md)

**Website: [https://leandroscovino.github.io/sidecar-for-nam-player/](https://leandroscovino.github.io/sidecar-for-nam-player/)** (the project page, the firmware builder and the manual)

Sidecar is an add-on for the [Dimehead](https://www.dimehead.de/) NAM Player (official firmware 1.2.0). It adds a polyphonic downtune, two 5-band EQs, a compressor, modulation pedals, delay presets, a Solo switch with a footswitch mode, an input level trim, clip indicators and more MIDI control, without replacing the pedal's own software.

**Sidecar is an unofficial community project. It is not affiliated with, authorised or endorsed by Dimehead. You use it at your own risk: see the Disclaimer below.** To go back to the official firmware at any time, install the official `namplayer.fw` the same way.

## News

- **5 December 2026:** Sidecar 2.25.1: safer imports and backups
- **4 December 2026:** Sidecar 2.25.0: a new Stage Mode screen

Details on the [website](https://leandroscovino.github.io/sidecar-for-nam-player/#news) and in the [changelog](CHANGELOG.md).

## Why it exists

Sidecar is free. It is made for the community and out of love for music, to make the NAM Player even better and to help more players discover it. Donations are welcome but entirely optional; they give no rights, support or warranty. [Donate with PayPal](https://www.paypal.com/donate/?business=D82BYLQKZGA58&no_recurring=0&item_name=Thank+you%21&currency_code=USD) if you wish.

## About Dimehead

[Dimehead](https://www.dimehead.de/) are the creators of the NAM Player. The pedal, its firmware and its original code are Dimehead's property; this repository contains none of it. Sidecar only adds to the official firmware, and it is made by an independent author.

## Disclaimer

**At your own risk.** Sidecar is an unofficial community project by Leandro Scovino. It is not affiliated with, authorised or endorsed by Dimehead. It has been tested on the author's own pedal only (firmware 1.2.0): other units or hardware revisions may behave differently, and on them it may not work, or it may leave the pedal unusable (bricked). Modifying the firmware of a pedal can void its warranty. Patching your firmware and using the patched firmware are entirely the responsibility of the owner of the pedal. There is no guarantee of any kind. Everything is provided "as is", without warranty, express or implied. The author accepts no liability for damage to your pedal or any other equipment, loss of data (presets, models) or any other loss arising from its use. Sidecar does not change the signed boot files, it checks the program at every start and does nothing if it is not firmware 1.2.0, and installing the official namplayer.fw the same way removes it. That is a design, not a guarantee.

The NAM Player, Dimehead and the other names mentioned are trademarks of their respective owners and are used only to describe compatibility. The firmware zip that the builder makes is Dimehead's official firmware 1.2.0 with Sidecar added: it contains Dimehead's code, so keep it for your own pedal and do not share it. (Full terms: [LICENSE](LICENSE).)

## Get it

1. Download the official **NAM Player 1.2.0** firmware zip from [Dimehead's firmware page](https://www.dimehead.de/firmware/).
2. Open the **[Sidecar firmware builder](https://leandroscovino.github.io/sidecar-for-nam-player/)** (on the website, press "Build your Sidecar firmware") in a desktop browser, drop the zip on it, and download the Sidecar zip it makes. Everything happens in your browser: your files are not uploaded, and the page also works offline (save it and open it from your disk).
3. Unpack the three files to a USB stick, plug it into the pedal, hold footswitch 4 while you switch the pedal on, and wait for the restart.

The firmware zip the builder makes contains Dimehead's firmware, so keep it for your own pedal and do not share it.

## The website and the manual

The website, **[https://leandroscovino.github.io/sidecar-for-nam-player/](https://leandroscovino.github.io/sidecar-for-nam-player/)**, is the project page: the idea, what Sidecar adds, how to get it, the manual and the credits. It is served from this repository with GitHub Pages; the files in the repository are its source, so open the website (not the files here) to use it.

## Manual

[Sidecar-Manual.pdf](https://leandroscovino.github.io/sidecar-for-nam-player/Sidecar-Manual.pdf) (or [Sidecar-Manual.html](https://leandroscovino.github.io/sidecar-for-nam-player/Sidecar-Manual.html), one file): every feature with screen pictures, and the complete MIDI map.

## License

Free to use, by **Leandro Scovino**. You may copy and share it unchanged with the credit "Sidecar by Leandro Scovino". Changed versions, or new works built on it, need the author's written permission. **Dimehead has full rights to all of it**: they may do anything they want with it, in their own firmware too (a credit would be appreciated if something is used in an official firmware, but it is only a request and entirely optional). This is source-available, not open source. Full text: [LICENSE](LICENSE). The builder page contains open-source libraries that keep their own licenses: [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

## What this repository contains

The builder page (`builder.html`), its source and build script (`builder-source/`, so the page can be rebuilt, as the LGPL requires), the manual, and the license files. The builder only accepts the official 1.2.0 files; on the pedal, Sidecar checks the program again at every start and does nothing if it is not 1.2.0.
