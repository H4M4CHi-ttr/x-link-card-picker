# X リンクカード選択

[English](README.md)

**v1.2.0 から、X の Web 版の新旧両方の UI に対応しました。** 表示中の UI を自動で判別します。

X の投稿に複数のリンクを入れたとき、どのリンクをカードに表示するか選べます。プレビューの上にある左右ボタンで切り替えるか、タイトルを押して一覧から選んでください。本文とリンクの順番はそのままです。

## インストール

1. [Tampermonkey](https://www.tampermonkey.net/) をインストールします。
2. [Greasy Fork の掲載ページ](https://greasyfork.org/ja/scripts/610296)を開き、Tampermonkey でインストールを確定します。
3. X を開いている場合は、ページを再読み込みします。

## 使い方

1. [x.com](https://x.com/) の投稿作成画面に、リンクを複数入れます。
2. X がカードを2件以上取得すると、プレビューの上に選択欄が出ます。
3. 表示したいカードを選びます。プレビューが切り替わり、選んだリンクが投稿のカード URL に指定されます。

選択欄は投稿画面の配色に合わせて変わり、キーボードでも操作できます。投稿内の各リンクのプレビューは、X の機能を使って取得します。Chrome と Tampermonkey の組み合わせで動作確認しています。X が投稿画面の内部仕様を変更すると、スクリプトの更新が必要になる場合があります。

## ブラウザー拡張機能への組み込み

v1.3.0 では、連携対応の拡張機能でカード選択を有効にすると、ユーザースクリプトが自動で停止します。拡張機能側で無効にすると、ユーザースクリプトが再開します。旧版を使っている場合は、更新後に X のタブを再読み込みしてください。

### モジュールを使う場合

[link-card-picker.mjs](https://github.com/H4M4CHi-ttr/x-link-card-picker/blob/main/link-card-picker.mjs) を拡張機能に同梱し、MIT ライセンスの表記を残してください。X の React の状態を参照するため、x.com の head と body が揃ってから、ページの **MAIN** ワールドで実行します。

```js
import { createLinkCardPicker } from './link-card-picker.mjs';

const picker = createLinkCardPicker();
picker.enable();  // 機能をオンにしたとき
picker.disable(); // オフにしたとき。再開可能
picker.destroy(); // 終了時にすべての監視を解除。再開不可
```

ページごとにインスタンスを1つ作り、機能のオン・オフや終了時に対応するメソッドを呼びます。複数の拡張機能があるときは、有効にした順に優先されます。すべて無効になるとユーザースクリプトが再開します。現在の担当は `picker.active` で確認できます。拡張機能の終了処理が走らなかった場合はページを再読み込みしてください。

### 独自の選択機能と連携する場合

次の属性を設定し、既存の選択欄とスタイルが消えてから独自の機能を起動します。停止時には、独自の UI と処理を片づけてから属性を削除します。この共有属性は1つの拡張機能で管理してください。複数の拡張機能を連携させる場合は上記のモジュールを使います。

```js
const key = 'data-x-link-card-picker-provider';
document.documentElement.setAttribute(key, 'extension');
// 独自の UI を削除し、変更した処理を元に戻した後
document.documentElement.removeAttribute(key);
```

属性は機能の重複を防ぐための目印です。本文は含みません。モジュールを変更したら、`node build.mjs` で配布用スクリプトを再生成してください。

## ライセンス

[MIT](LICENSE)
