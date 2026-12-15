# X Link Card Picker

[日本語](README.ja.md)

**Version 1.2.0 supports both the new and classic X web interfaces.** The script detects the interface automatically.

Choose which link card the X post composer uses when your post contains multiple links. Use the arrows above the preview to browse the cards or click the title to pick one from the list. The post text and link order stay as you wrote them.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open [X Link Card Picker on Greasy Fork](https://greasyfork.org/en/scripts/610296) and confirm installation in Tampermonkey.
3. Reload X if it is already open.

## Use

1. Open the post composer on [x.com](https://x.com/) and add multiple links.
2. Once X has loaded previews for at least two of them, the picker appears above the card.
3. Choose the card you want. The preview updates and the selection is passed to the composer as the post's card URL.

The picker follows the composer's color theme and can be used with a keyboard. It uses the built-in X preview service to load cards for the links in your post. Compatibility has been checked in Chrome with Tampermonkey. The script relies on X's internal composer state and may need an update when X changes it.

## Integrate with a browser extension

Version 1.3.0 automatically pauses the userscript while a compatible extension provides the picker. When the extension releases it, the userscript resumes. Upgrade older copies and reload open X tabs before testing.

### Use the module

Bundle [link-card-picker.mjs](https://github.com/H4M4CHi-ttr/x-link-card-picker/blob/main/link-card-picker.mjs) with your extension. Run it in the page's **MAIN** world on x.com after the head and body exist. Keep the MIT notice. The module uses X's React state and needs no extension permissions of its own.

```js
import { createLinkCardPicker } from './link-card-picker.mjs';

const picker = createLinkCardPicker();
picker.enable();  // When the user enables this feature
picker.disable(); // Release it until enabled again
picker.destroy(); // Permanent cleanup on teardown
```

Keep one instance per document. Call the methods from your feature toggle and teardown handlers. The first enabled extension takes priority, followed by other extensions in order of activation, then the userscript. Read `picker.active` to check ownership. Reload the page if your extension is unloaded without running cleanup.

### Use an independent implementation

Set the marker before mounting your controls. Wait for the existing picker to release its style and controls before attaching your own. Remove the marker after cleaning up. Reserve this shared marker for a single provider. Use the module for multiple cooperating extensions.

```js
const key = 'data-x-link-card-picker-provider';
document.documentElement.setAttribute(key, 'extension');
// After removing your controls and restoring your hooks:
document.documentElement.removeAttribute(key);
```

This marker coordinates ownership only. It grants no access to the draft. When modifying the module, run `node build.mjs` and ship the rebuilt userscript.

## License

[MIT](LICENSE)
