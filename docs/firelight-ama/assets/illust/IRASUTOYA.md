# いらすとやの挿絵

発表用HTMLと配布用PDFでは、本編14枚の26か所に、いらすとやの挿絵12点を使っています。公式ページと利用規約は2026-12-13に確認しました。[ご利用について](https://www.irasutoya.com/p/terms.html)・[よくあるご質問](https://www.irasutoya.com/p/faq.html)

## 入手元と掲載箇所

| 保存名 | 掲載スライド | 公式素材ページ | ページ内の画像ファイル名 |
|---|---|---|---|
| `safe.png` | 5, 13, 21, 29, 43 | [金庫のイラスト](https://www.irasutoya.com/2014/04/blog-post_2393.html) | `kinko.png` |
| `operator.png` | 5, 43 | [いろいろな表情のスーツを着た人のイラスト（男性）](https://www.irasutoya.com/2019/04/blog-post_87.html) | `business_man1_1_smile.png` |
| `staker.png` | 5, 29, 41, 42 | [貯金のイラスト](https://www.irasutoya.com/2015/02/blog-post_359.html) | `chokin_woman.png` |
| `user-sad.png` | 4 | [貯金に失敗した人のイラスト（男性）](https://www.irasutoya.com/2017/11/blog-post_800.html) | `money_chokin_shippai_man.png` |
| `hacker.png` | 4 | [ハッカーのイラスト（セキュリティー）](https://www.irasutoya.com/2013/09/blog-post_3149.html) | `computer_hacker.png` |
| `judges.png` | 5, 28 | [テレビ番組の審査員のイラスト（男性）](https://www.irasutoya.com/2019/05/blog-post_28.html) | `tv_shinsain_man.png` |
| `not-insurance.png` | 6 | [バツマークを出している男性のイラスト](https://www.irasutoya.com/2015/02/blog-post_682.html) | `pose_ng_man.png` |
| `phone.png` | 38, 39, 43 | [スマートフォンを使う男性のイラスト](https://www.irasutoya.com/2014/12/blog-post_384.html) | `smartphone3_man.png` |
| `phishing.png` | 41 | [フィッシングサイトのイラスト](https://www.irasutoya.com/2019/03/blog-post_66.html) | `website_phishing.png` |
| `question.png` | 45 | [手を上げている女性のイラスト](https://www.irasutoya.com/2013/06/blog-post_3196.html) | `kyosyu_woman.png` |
| `caution.png` | 43 | [「注意」のイラスト文字](https://www.irasutoya.com/2014/05/blog-post_5.html) | `pop_chuui.png` |
| `shield.png` | 3, 41, 42, 43 | [ペルタのイラスト（盾）](https://www.irasutoya.com/2020/05/blog-post_966.html) | `war_tate_pelta.png` |

## 再ビルド

1. 各公式ページで対象の画像を開き、表の保存名で `docs/firelight-ama/assets/images/irasutoya/` に保存します。素材を単体で再配布しないよう、このディレクトリのPNGはGit管理から除外しています。
2. `docs/firelight-ama/` で `bun run build && bun run validate` を実行します。ビルドログに「いらすとやの画像に26か所を差し替えました」と表示されます。

ビルドにはローカルのPNGを使います。PNGがない箇所は `assets/illust/` のオリジナルSVGで描画されます。
