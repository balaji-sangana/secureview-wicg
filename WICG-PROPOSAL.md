# SecureView — Selective redaction for screenshots and screen sharing

## Introduction

A person sharing a browser window can accidentally disclose values they need to see while presenting. For example, a payroll reviewer may need to read the exact pay and account details while discussing the rest of the page with a colleague. Switching to a separate redacted view makes it harder to keep the discussion and the review in sync.

SecureView proposes the HTML element `<secureview>` so a site can provide replacement text for a marked value. The browser would show the original to the person at the device and render the replacement in supported captures. The surrounding page would remain visible.

## Use cases

- A payroll reviewer shares a screen to discuss department information while the audience sees “Amount withheld” and “Account withheld.”
- A support agent walks a customer through a settings page while keeping internal identifiers out of shared frames and screenshots.

## Goals

- Let authors provide meaningful replacement text for individual fields.
- Preserve the surrounding layout and keep the original readable to the local user when the browser and platform support separate rendering.
- Give the person sharing a reliable indication of what the recipient can see. Keep capture controls and override decisions with the user or browser.

## Proposed solution

Start with short text in top-level documents. On a supported capture path, the browser would draw the replacement in captured frames from the first frame onward. A tab capture can use the browser's own rendering pipeline. Window and display capture may require cooperation from the operating system or compositor.

The prototype uses the following markup. The proposed element name and authoring syntax are open for discussion.

```html
<secureview>
  Amount withheld
  <template data-original>$6,420.00</template>
</secureview>
```

The ordinary rendering exposes the placeholder. The browser leaves it in the captured output and shows the original locally through a capture-excluded surface when available. If the browser cannot establish that surface, the proposed default is to keep the placeholder visible locally. A browser that ignores the element will still render the placeholder in this example because the original is in an inert template. The original remains present in the document source.

## Prototype and results

The build instructions, Chromium patch, and redacted test media are available in the [SecureView prototype repository](https://github.com/balaji-sangana/secureview-wicg).

A patched Windows Chromium build at revision `f28e6f84b22b55921498dda9efd7f5c6a2f313be` implements the experiment behind a launch flag on a loopback fixture. The page renders placeholders, and the foreground window displays the originals using Windows surfaces marked `WDA_EXCLUDEFROMCAPTURE`. The fictional fixture shows two marked fields, monthly pay and bank account. [Windows display affinity documentation](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-setwindowdisplayaffinity)

| Capture path | Test result |
| --- | --- |
| Windows PrtSc | The presenter reported that pressing PrtSc by itself produced a screenshot with both placeholders while the original values stayed visible locally. An earlier automated attempt produced no new clipboard image. |
| Windows Alt+PrtSc | The inspected screenshot contained both placeholders and the surrounding page. |
| Local Chromium WebRTC receiver | The inspected tab, window, and entire-screen frames showed both placeholders. |
| Google Meet | The presenter reported that the other participant saw both placeholders and the surrounding page in tab, window, and entire-screen sharing while the originals stayed visible locally. |
| Microsoft Teams desktop for Windows | The presenter reported the same result for window and entire-screen sharing. |
| Zoom desktop for Windows | The presenter reported the same result for window and entire-screen sharing. |

These results cover one patched Windows Chromium build and the capture paths listed above. Cross-platform behavior, other browser engines, and frame-by-frame behavior during navigation, resizing, focus changes, and capture startup still need evaluation. The Windows exclusion mechanism applies to specific capture APIs. Physical cameras, hardware capture, and privileged access to the document or display are outside the proposal's scope.

### Public proof of concept

The media use fictional values. The public copies crop out participant names and avatars. The PrtSc video is silent.

**Google Meet entire-screen share, presenter view.** The presenter can read the original monthly pay and account values.

![Presenter sees both original fictional values while sharing the screen](github-evidence/meet-presenter.png)

**Google Meet entire-screen share, participant view.** The participant sees “Amount withheld,” “Account withheld,” and the rest of the fixture.

![Google Meet participant sees two placeholders and the surrounding page](github-evidence/meet-participant.png)

**Windows PrtSc demonstration.** The 22-second video shows the original values on the presenter’s screen, followed by the Snipping Tool result showing both placeholders.

[Watch the PrtSc demonstration (MP4)](github-evidence/windows-prtsc-demo.mp4)

<details>
<summary>More screenshots from the live sharing tests</summary>

**Window share, presenter view.**

![Presenter sees both original fictional values while sharing the browser window](github-evidence/window-share-presenter.png)

**Window share, participant view.**

![Participant sees both placeholders in the shared browser window](github-evidence/window-share-participant.png)

**Zoom, participant view of the shared window.**

![Zoom participant sees both placeholders in the shared Chromium window](github-evidence/zoom-participant-window.png)

**Zoom, participant view of the shared desktop.**

![Zoom participant sees both placeholders on the shared desktop](github-evidence/zoom-participant-desktop.png)

**Additional presenter photos.**

![Alternate presenter photo from the Google Meet entire-screen share](github-evidence/meet-presenter-alternate.png)

![Alternate presenter photo from the window share](github-evidence/window-share-presenter-alternate.png)

</details>

## Alternatives and related work

### Extend the global `hidden` attribute

Crissov suggested adding a keyword to the existing `hidden` attribute. A possible keyword is `hidden="in-capture"`. An illustrative `capture-placeholder` attribute on the marked element would point to the ID of an ordinary element containing the replacement. [Crissov’s comment on WICG issue #326](https://github.com/WICG/proposals/issues/326#issuecomment-7619870963)

```html
<span hidden="in-capture" capture-placeholder="pay-placeholder">$6,420.00</span>
<span id="pay-placeholder">Amount withheld</span>
```

| View | Proposed output |
| --- | --- |
| Local view with capture redaction available | `$6,420.00` in the field, with the placeholder suppressed |
| Supported capture | `Amount withheld` in the same field |
| Local view without capture redaction available | `Amount withheld` |

In browsers that do not recognize `in-capture`, the HTML Standard's invalid-value default puts the first `span` in the Hidden state. The second `span` remains visible through ordinary HTML rendering. Author CSS can override the default styling of `hidden`, so this fallback assumes the page preserves that behavior. The original remains accessible through the document source and DOM. [HTML Standard](https://html.spec.whatwg.org/multipage/interaction.html#the-hidden-attribute)

This example is a design sketch. The keyword and the reference attribute are proposed syntax. Open questions include how to handle a missing placeholder reference and how to expose just the appropriate value to assistive technology in each view.

### Other approaches

A separate redacted page works with existing browsers and requires the presenter to select and manage that view. The [Web App Manifest screenshot-prevention proposal](https://github.com/w3c/manifest/issues/1154) explored disabling capture by PWA route. The [TPAC capture-prevention breakout](https://www.w3.org/2024/Talks/TPAC/breakouts/capture-prevention.pdf) discussed element-level hints and user control. SecureView brings a prototype of author-supplied per-field replacements to that discussion.

## Privacy and security considerations

- Capture redaction addresses accidental disclosure from visual capture. Anyone with access to the DOM or source can inspect the original text in the sample markup. Sites must enforce access to sensitive values before delivering them to a client.
- A site could use different local and captured renderings to mislead people. For example, it could show the presenter a fee or warning while substituting innocuous text in the shared view. The presenter might be unaware of the substitution, and recipients might treat a screenshot or recording as a faithful record of what the presenter saw. Even a visible mask can obscure important context.
- For browser-controlled capture, safeguards to evaluate include a browser-owned indicator when redaction is active and a preview of the captured output before sharing. The presenter should be able to review that output and decide whether to proceed or stop. Sites should receive no new signal that a person started a screenshot or recording.
- The initial design could use a browser-generated mask or standard redaction label in the captured output. This would make each redaction visible to recipients and prevent a site from supplying misleading replacement text in that mode. Whether to allow author-supplied replacements, and under what conditions, remains an open question.
- OS-level capture needs separate evaluation. The browser's ability to show an indicator, provide a preview, or know whether redaction reached the captured output depends on the platform and capture path. The design should define a fallback for paths where the browser cannot verify the result.
- Anyone relying on redaction needs to understand what happens when the capture path is unknown or changes mid-session. The browser must avoid exposing originals in initial or transitional captured frames for any path it claims to support.
- Accessibility and output semantics need explicit design. The local user's assistive technology should have access to the value the user is authorized to read. Clipboard, print, PDF, and accessibility-based sharing each need defined behavior.

## Let's discuss

1. Should authors pair a value with its replacement using a dedicated HTML element or a new `hidden` keyword with a placeholder reference?
2. Which capture paths can browsers implement interoperably, and what fallback should they use on platforms that cannot produce two renderings?
3. How should the browser preview the redacted result and let the user control whether redaction applies?
