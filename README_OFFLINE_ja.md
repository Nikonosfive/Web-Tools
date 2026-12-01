# TERRAIN LAB オフライン公開セット（5.2.0）

## 配置先
このフォルダの**中身すべて**を、Webサイトの次のディレクトリへアップロードしてください。

`/Web-Tools/TERRAIN/`

公開URL：

- `https://site.tadr-tech.info/Web-Tools/TERRAIN/index.html`
- `https://site.tadr-tech.info/Web-Tools/TERRAIN/sw.js`
- `https://site.tadr-tech.info/Web-Tools/TERRAIN/manifest.webmanifest`

必要な構成：

```text
Web-Tools/TERRAIN/
├── index.html
├── sw.js
├── manifest.webmanifest
└── icons/
    ├── favicon.svg
    ├── icon-192.png
    ├── icon-512.png
    └── apple-touch-icon.png
```

## 初回利用
1. すべてのファイルを同じディレクトリ構造で公開する。
2. HTTPSで `index.html` を開く。
3. 初回はオンライン状態で開き、Service Workerのインストールを待つ。
4. いったん再読み込みし、ガイド内の「オフライン起動」状態が「オフライン対応済み」になることを確認する。
5. Android Chromeはメニューから「アプリをインストール」または「ホーム画面に追加」。iOS/iPadOS Safariは共有メニューから「ホーム画面に追加」。
6. 機内モードにして、ページ／ホーム画面アプリが起動することを確認する。

## キャッシュ方針
Service Workerがキャッシュするのは小さなアプリ本体のみです。

- `index.html`
- `manifest.webmanifest`
- `icons/*`

`.terrainlab`、`.zip`、`.gpx`、`.f32`、任意のPNGタイルやユーザーファイルはService Worker CacheStorageへ保存しません。地図パッケージはTerrain Lab既存のIndexedDB保存機能／ファイル再選択で管理します。

したがって、**アプリ本体をオフライン起動できることと、読み込んだ地図パッケージをオフラインで再利用できることは別条件**です。大容量・セッション限定パッケージは、元ファイルを端末に残してください。

## 更新
`sw.js` の `CACHE_NAME` をリリースごとに更新してください。Service Workerは新しい `sw.js` を検出すると新しいシェルキャッシュを作り、旧シェルキャッシュを削除します。HTMLとアイコンだけでなく、sw.jsも同時にアップロードしてください。

## 注意
- Service WorkerはHTTPS（またはlocalhost）でのみ利用できます。
- `sw.js` は必ず `index.html` と同じ `/Web-Tools/TERRAIN/` 直下に置いてください。登録スコープもそのディレクトリ内に限定しています。
- `sw.js` は同一オリジンかつ自身のスコープ内のページ／アセットのみ処理します。他のディレクトリや外部サイトの通信には介入しません。
- 初回アクセス前はオフラインでインストールできません。必ず一度オンラインで開いてください。
- Webサーバーが `sw.js` をJavaScriptとして配信すること（Content-Type: `text/javascript` または `application/javascript`）を確認してください。
