## Misskey / Mastodon (single post, JP+EN in one)

> Notes
> - Must be a single post (don't split into replies).
> - Attach images similarly to tweet: 1 overview + a few feature images if desired.
>   (Fediverse allows multiple attachments; consider 4 images total: overview + 3 key features.)
> - Hashtag: `#AvatarOptimizer`.

```md
おまたせしました！
#AvatarOptimizer v1.9.0 をリリースしました！
(mastodon等の場合画像の一部が省略されてることがあります。リモートの方はオリジナルを参照ください)

■ 主な新機能 / 変更点
- Animator最適化がさらに強化（Complete Graph -> Entry/Exit 最適化、Entry/Exit -> 1D BlendTree 対応拡大）
  - さらに、Motion Time の扱い対応、直線的な Entry/Exit パターン、Greater / Less 条件への対応など、より多くのケースを変換対象にできるようになりました。
- BlendShape の自動 Freeze が強化（weight 0〜1 のレイヤーにも対応）
- 掴める PhysBone が無い場合、PhysBone を自動でマージ
- Remove Mesh 系が Basic Mesh にも一部対応
- 新: Merge Material（lilToon / ToonStandard 等対応）＋ Max Texture Size
- Lint 機能（よくあるパフォーマンス低下ミス検出）／最適化結果表示
- バグ報告用データ収集ウィンドウ (https://vpm.anatawa12.com/avatar-optimizer/ja/docs/bug-report-helper/)
- 開発者向け: RemoveMeshByMask の Component API / MergePhysBone の公開 API 等
- 各種バグ修正

詳しくはこちら: https://vpm.anatawa12.com/avatar-optimizer/ja/docs/changelog/#1.9.0

不具合かも？と思ったら NDMF Discord へご連絡ください:
NDMF Discord: https://discord.gg/dV4cVpewmM

---

Thanks for waiting!
I've released #AvatarOptimizer v1.9.0!
(Images may be cropped on Mastodon instances; please refer to the original if you're remote)

■ What's new
- Stronger Animator optimizations (Complete Graph -> Entry/Exit optimization, broader Entry/Exit -> 1D BlendTree coverage)
  - Additionally, Motion Time handling, linear Entry/Exit patterns, and Greater/Less transition conditions are now supported in more cases.
- Auto Freeze BlendShapes supports more cases (including layers with weight between 0 and 1)
- Auto-merge PhysBones when no "grabbable" PhysBone is detected
- Remove Mesh components now support Basic Meshes (in some cases)
- New "Merge Material" (supports lilToon / ToonStandard / others) + Max Texture Size component
- Minimal linting, optimization summary (console)
- a data-collection window for bug reports (https://vpm.anatawa12.com/avatar-optimizer/en/docs/bug-report-helper/)
- For developers: Component API for RemoveMeshByMask, public API for MergePhysBone, etc.
- Various bug fixes

See details here: https://vpm.anatawa12.com/avatar-optimizer/en/docs/changelog/#1.9.0

If something seems wrong, please report it on the NDMF Discord:
NDMF Discord: https://discord.gg/dV4cVpewmM
```


📷 Image ideas (attachments)
1) Overview card: "AAO: Avatar Optimizer 1.9.0" + 5-7 bullets
2) Animator graph before/after (Entry/Exit optimization)
3) Merge Material before/after (multi materials -> one)
4) Console optimization summary / bug-report window screenshot


Tweet thread (link)

- Tweet thread (English/Japanese): <PASTE_TWEET_THREAD_URL_HERE>

