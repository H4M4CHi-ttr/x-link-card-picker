# X Link Card Picker

[日本語](README.ja.md)

Choose which link card the X post composer uses when your post contains multiple links. Use the arrows above the preview to browse the cards or click the title to pick one from the list. The post text and link order stay as you wrote them.

## Install

1. Install [Tampermonkey](https://www.tampermonkey.net/).
2. Open [the userscript](https://raw.githubusercontent.com/H4M4CHi-ttr/x-link-card-picker/main/x-link-card-picker.user.js) and confirm installation in Tampermonkey.
3. Reload X if it is already open.

## Use

1. Open the post composer on [x.com](https://x.com/) and add multiple links.
2. Once X has loaded previews for at least two of them, the picker appears above the card.
3. Choose the card you want. The preview updates and the selection is passed to the composer as the post's card URL.

The picker follows the composer's color theme and can be used with a keyboard. It uses the previews that X already loads. Compatibility has been checked in Chrome with Tampermonkey. The script relies on X's internal composer state and may need an update when X changes it.

## License

[MIT](LICENSE)
