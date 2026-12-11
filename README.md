# SecureView

SecureView is a proposal for an HTML element, `<secureview>`, that replaces marked values in supported screenshots and screen shares while the presenter continues to see the original values. The prototype uses a fictional payroll page in a patched Windows Chromium build.

- [WICG proposal and test results](WICG-PROPOSAL.md)
- [Public screenshots and video](github-evidence)
- [Windows PrtSc demonstration (MP4)](github-evidence/windows-prtsc-demo.mp4)

## Build the prototype

Use a clean Windows Chromium checkout at revision `f28e6f84b22b55921498dda9efd7f5c6a2f313be` with the [Chromium Windows build prerequisites](https://chromium.googlesource.com/chromium/src/+/main/docs/windows_build_instructions.md). From the Chromium `src` directory, apply [the prototype patch](secureview-capture-modes.patch) and build.

```powershell
git apply "C:\path\to\secureview-wicg-public\secureview-capture-modes.patch"
gn gen out/SecureView
autoninja -C out/SecureView -j 4 chrome
```

## Run the fixture

Run `node serve.mjs` from this repository. In another terminal, launch the patched browser from Chromium's `src` directory.

```powershell
.\out\SecureView\chrome.exe --user-data-dir="$env:TEMP\secureview-redact" --enable-secureview-window-prototype --secureview-capture-mode=redact http://127.0.0.1:8091/redact
```

Keep the fixture in the foreground. The local view shows the original demo values when Windows can create the capture-excluded surfaces. Check the resulting screenshot or confirm the recipient sees **Amount withheld**, **Account withheld**, and the surrounding page.

The patch also includes two whole-window experiments. Change the launch mode to `omit` or `black`, use a separate profile for each, and open `http://127.0.0.1:8091/protected`. These modes activate after load, so early frames may be captured. The [proposal](WICG-PROPOSAL.md) describes the tests, platform limits, and open design questions.

The [Chromium license notice](CHROMIUM-LICENSE) accompanies the Chromium patch.
