## Discord Announcement AAO: Avatar Optimizer v1.9.0 (JP + EN)

> Notes
> - Include the policy: "we announce feature releases on Discord."
> - Keep it easy to paste into Discord (no code fences needed in actual post).

---

### English

【AAO: Avatar Optimizer 1.9.0】

Thanks for waiting!
AAO: Avatar Optimizer v1.9.0 has been released!
Details: https://vpm.anatawa12.com/avatar-optimizer/en/docs/changelog/#1.9.0

Highlights:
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

If something seems wrong, please report us on GitHub or #support.

(Info) On Discord, we only announce **feature releases** of AAO: Avatar Optimizer.

---

### 日本語

【AAO: Avatar Optimizer 1.9.0】

おまたせしました！
AAO: Avatar Optimizer v1.9.0 をリリースしました！
詳しくはこちら: https://vpm.anatawa12.com/avatar-optimizer/ja/docs/changelog/#1.9.0

主な新機能:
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

不具合かも？と思ったら GitHub や #サポート などでお知らせください。

（案内）Discordで AAO: Avatar Optimizer の更新の告知は **機能追加リリースのみ** にしています。
