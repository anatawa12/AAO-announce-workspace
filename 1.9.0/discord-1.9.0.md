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
- Stronger Animator optimizations (Complete Graph -> Entry/Exit optimization, expanded Entry/Exit -> 1D BlendTree coverage)
  - Now supports Motion Time in states (when shared across states), linear Entry/Exit patterns, and Greater/Less transition conditions.
- Auto Freeze BlendShapes supports more cases
- Automatically merge PhysBones when no "grabbable" PhysBone is detected
- Remove Mesh components now support Basic Meshes (some cases)
- New Merge Material (lilToon / ToonStandard / others) and Max Texture Size
- Minimal linting, optimization summary, and a data-collection window for bug reports
- Expanded public/component APIs (RemoveMeshByMask API, MergePhysBone public API, etc.)
- Various bug fixes

If something seems wrong, please report it (issues/NDMF Discord).
NDMF Discord: https://discord.gg/dV4cVpewmM

(Info) On Discord, we only announce **feature releases**.

---

### 日本語

【AAO: Avatar Optimizer 1.9.0】

おまたせしました！
AAO: Avatar Optimizer v1.9.0 をリリースしました！
詳しくはこちら: https://vpm.anatawa12.com/avatar-optimizer/ja/docs/changelog/#1.9.0

主な新機能:
- Animator最適化がさらに強化（Complete Graph->Entry/Exit最適化 / Entry/Exit->1D BlendTree対応拡大）
  - Motion Time の扱い、直線的な Entry/Exit パターン、Greater / Less 条件への対応など、より多くのケースに対応できるようになりました。
- BlendShapeの自動Freezeが強化（対応ケース増）
- 掴めるPhysBoneが無いなら PhysBone を自動マージ
- Remove Mesh系が Basic Mesh にも一部対応
- 新「Merge Material」（lilToon等対応）＋ Max Texture Size
- Linting追加 / 最適化結果表示 / バグレポート用データ収集ウィンドウ
- 公開API/Component APIの拡充（RemoveMeshByMask API / MergePhysBone 公開API など）
- 各種バグ修正

不具合かも？と思ったら Issues や NDMF Discord などでお知らせください。
NDMF Discord: https://discord.gg/dV4cVpewmM

（案内）Discordでの告知は **機能追加リリースのみ** にしています。
