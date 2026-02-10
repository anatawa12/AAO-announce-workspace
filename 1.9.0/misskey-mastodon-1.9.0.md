## Misskey / Mastodon (single post, JP+EN in one)

> Notes
> - Must be a single post (don't split into replies).
> - Attach images similarly to tweet: 1 overview + a few feature images if desired.
>   (Fediverse allows multiple attachments; consider 4 images total: overview + 3 key features.)
> - Hashtag: `#AvatarOptimizer`.

```md
おまたせしました！
#AvatarOptimizer v1.9.0 をリリースしました！

■ 主な新機能 / 主な変更点
- Animator最適化がさらに強化（Complete Graph->Entry/Exit最適化 / Entry/Exit->1D BlendTreeの対応拡大）
- BlendShapeの自動Freezeが強化（weight 0〜1 のレイヤーがあっても対応ケース増）
- 掴めるPhysBoneが無いなら PhysBone を自動マージ
- Remove Mesh系が Basic Mesh にも一部対応
- 新「Merge Material」（lilToon/ToonStandard等対応）＋ Max Texture Size
- Linting（パフォーマンスを落としやすいミス検出）/ 最適化サマリ表示 / バグレポート用データ収集ウィンドウ
- 開発者向け: RemoveMeshByMask のComponent API / MergePhysBone 公開API など
- 各種バグ修正

詳しくはこちら: https://vpm.anatawa12.com/avatar-optimizer/ja/docs/changelog/#1.9.0

不具合かも？と思ったら NDMF Discord などでお知らせください:
NDMF Discord: https://discord.gg/dV4cVpewmM

---

Thanks for waiting!
I've released #AvatarOptimizer v1.9.0!

■ What's new
- Even stronger Animator optimizations (Complete Graph -> Entry/Exit optimization, broader Entry/Exit -> 1D BlendTree coverage)
- Auto Freeze BlendShapes supports more cases (including layers with weight between 0 and 1)
- Automatically merge PhysBones when no "grabbable" PhysBone is detected
- Remove Mesh components now support Basic Meshes (in some cases)
- New "Merge Material" (supports lilToon / ToonStandard / others) + Max Texture Size component
- Minimal linting, optimization summary (console), and a data-collection window for bug reports
- For developers: Component API for RemoveMeshByMask, public API for MergePhysBone, etc.
- Various bug fixes

See details here: https://vpm.anatawa12.com/avatar-optimizer/en/docs/changelog/#1.9.0

If something seems wrong, please report it on the NDMF Discord:
NDMF Discord: https://discord.gg/dV4cVpewmM

---

📷 Image ideas (attachments)
1) Overview card: "AAO: Avatar Optimizer 1.9.0" + 5-7 bullets
2) Animator graph before/after (Entry/Exit optimization)
3) Merge Material before/after (multi materials -> one)
4) Console optimization summary / bug-report window screenshot

```
