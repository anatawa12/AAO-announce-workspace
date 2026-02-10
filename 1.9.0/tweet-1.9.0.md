## Tweet / X (thread) - AAO: Avatar Optimizer v1.9.0

> Notes
> - 1st tweet: highlight list (like 1.8). 2nd+ tweets: explain each highlight.
> - Attach images: 1st tweet = overview image. 2nd+ = one image per feature.
> - Hashtags: use `#AvatarOptimizer` (do **not** use AAO tag).
> - Naming: prefer `AAO: Avatar Optimizer` in text (spaces may be omitted if needed).

---

### Tweet 1 (JP) + Image 1 (overview)

```text
おまたせしました！
#AvatarOptimizer v1.9.0 をリリースしました！

主な新機能👇
- Animator最適化がさらに強化
- 自動Freeze BlendShapeが強化
- Merge Material / Max Texture Size

詳しくはこちら:
https://vpm.anatawa12.com/avatar-optimizer/ja/docs/changelog/#1.9.0
```

### Tweet 1 (EN) + Image 1 (overview)

```text
Thanks for waiting!
I've released #AvatarOptimizer v1.9.0!

Key updates:
- Stronger Animator optimizations
- Better Auto Freeze BlendShapes
- Merge Material + Max Texture Size

See details here:
https://vpm.anatawa12.com/avatar-optimizer/en/docs/changelog/#1.9.0
```

Image 1 idea:
- Title: "AAO: Avatar Optimizer 1.9.0"
- Big subtitle: "Thanks for waiting!" / "おまたせしました！" (small)
- 6-7 bullets (this is where we can include what didn't fit in the tweet text):
  - Animator optimizations (Entry/Exit optimizations)
  - Better Auto Freeze BlendShapes
  - Auto-merge PhysBones (when nothing is grabbable)
  - Remove Mesh now supports Basic Meshes
  - Merge Material (lilToon/ToonStandard/etc.)
  - Max Texture Size
  - (optional) Linting + Optimization summary + Bug-report window
- Footer: changelog URL (short as possible)

---

### Tweet 2 (Feature: Animator Optimizer upgrades) + Image 2

JP:
```text
【Animator最適化がさらに強化】
AAO: Avatar Optimizer 1.9 では Animator Optimizer(Trace and Optimize) に新しい最適化が追加され、
毎フレーム計算される遷移数を減らせる見込みです。

また、Entry/Exit->1D BlendTree最適化がより多くの条件・構成に対応しました。
（Linear Entry-Exit / Greater・Less・Float条件 / Motion Time など）
```

EN:
```text
[Animator optimizations]
AAO: Avatar Optimizer 1.9 adds new optimizations to the Animator Optimizer (Trace and Optimize),
expected to reduce transitions evaluated every frame.

Entry/Exit -> 1D BlendTree optimization also supports more patterns/conditions.
```

Image 2 idea:
- Prefer a simple "before -> after" diagram:
  - Left: crowded Animator graph (many states/transitions)
  - Right: simplified graph with Entry/Exit style optimization (fewer transitions)
- Small callouts (keep text minimal):
  - "Complete Graph -> Entry/Exit"
  - "Entry/Exit -> 1D BlendTree"

---

### Tweet 3 (Feature: Auto Freeze BlendShape improvements) + Image 3

JP:
```text
【BlendShapeの自動Freezeが強化】
重みが 0〜1 の間でアニメーションするレイヤーがあっても、
条件によってはFreezeできるケースが増えました。

これまで「Freezeできない」ことがあったアバターでも、
メッシュ・BlendShapeの負荷を減らせる可能性があります。
```

EN:
```text
[Auto Freeze BlendShapes got smarter]
AAO can now freeze BlendShapes even when they're animated in layers whose weight is between 0 and 1
(in more cases than before).

This can reduce mesh/BlendShape cost on avatars that previously couldn't be frozen.
```

Image 3 idea:
- Inspector screenshot of Auto Freeze BlendShape settings
- A tiny overlay caption:
  - JP: "weight 0..1 のレイヤーがあっても対応ケース増"
  - EN: "More cases supported (incl. layer weight 0..1)"
- Optional: before/after of BlendShape curves removed/frozen (small)

---

### Tweet 4 (Feature: PhysBone auto-merge when not grabbable) + Image 4

JP:
```text
【PhysBoneの自動マージがより便利に】
掴める(Grabbing) PhysBone が検出されない場合、
AAO が自動で PhysBone をマージできるようになりました。

「掴みギミックが無い髪・服」などで設定が楽になります。
```

EN:
```text
[PhysBone auto-merge when nothing is grabbable]
If AAO doesn't detect any "grabbable" PhysBone, it can now automatically merge PhysBones.

This helps for hair/clothes setups where you don't use grabbing features.
```

Image 4 idea:
- Hierarchy screenshot:
  - Before: many PhysBone components
  - After: merged PhysBone (1 component)
- Caption:
  - JP: "掴み要素が無い PhysBone は自動マージ"
  - EN: "Auto-merge when nothing is grabbable"

---

### Tweet 5 (Feature: Remove Mesh supports Basic Mesh) + Image 5

JP:
```text
【Remove Mesh が Basic Mesh にも対応】
Remove Mesh By Mask などの Remove Mesh 系コンポーネントが、
SkinnedMesh だけでなく Basic Mesh でも一部対応しました。

（※ BlendShape を使う Remove Mesh By BlendShape は対象外です）
```

EN:
```text
[Remove Mesh now supports Basic Meshes]
Remove Mesh components (e.g. Remove Mesh By Mask) now work on some Basic Meshes too,
not only Skinned Mesh Renderers.

(Note: Remove Mesh By BlendShape is still SkinnedMesh-only.)
```

Image 5 idea:
- Screenshot showing Mesh Renderer (basic mesh) with a Remove Mesh component working
- If possible, show mask/preview overlay
- Caption:
  - JP: "Basic Mesh も一部対応"
  - EN: "Basic Mesh support (some cases)"

---

### Tweet 6 (Feature: New Merge Material + Max Texture Size) + Image 6

JP:
```text
【マテリアル統合が新しく】
Merge ToonLit Material の後継として「Merge Material」コンポーネントを追加しました。
複数マテリアルを1つにまとめ、lilToon / ToonStandard など幅広いシェーダーに対応します。
（Merge ToonLit Material は非推奨。次のメジャーで削除予定です）

さらに、テクスチャサイズを制限する Max Texture Size も追加しました。
```

EN:
```text
[Merge Material + Max Texture Size]
New "Merge Material" merges multiple materials into one and supports many shaders
(incl. lilToon / ToonStandard).

Merge ToonLit Material is deprecated (removed in the next major version).
Also new: Max Texture Size.
```

Image 6 idea:
- Before/after material slots:
  - Before: multiple material slots
  - After: single merged material
- Add small icons/text for supported shaders:
  - "lilToon" / "ToonStandard" / "etc."
- If you need to mention deprecation without text bloat, just put:
  - "Merge ToonLit Material: deprecated"
- Optional additional panel: Max Texture Size inspector

---

### Tweet 7 (Feature: Linting + Metrics + Bug report window + APIs) + Image 7

JP:
```text
【制作支援: Lint / サマリ / バグレポート】
AAO がパフォーマンスを落としやすいミスを最低限検出する Linting を追加しました。
（現状は「同一マテリアルの多重Pass」などを検出）

また、最適化結果のサマリをコンソールに表示(既定ON)し、
バグ報告向けの「データ収集ウィンドウ」も追加しました。

開発者向けには RemoveMeshByMask のComponent APIや MergePhysBone の公開APIなども増えています。
```

EN:
```text
[Creator support]
AAO now does minimal linting to detect common performance-killing mistakes
(e.g. duplicated multi-pass rendering with the same material).

It also prints an optimization summary and adds a data-collection window for bug reports.
```

Image 7 idea:
- 2-panel image works well:
  1) Console screenshot: optimization summary
  2) Bug-report data collection window
- A small note:
  - JP: "Linting でありがちなミスも検出"
  - EN: "Minimal linting for common mistakes"

---

### Final tweet (Support / bug reports)

JP:
```text
これらの新機能に加えて、各種バグ修正も含まれます。

不具合かも？と思ったら NDMF Discord などで気軽に連絡ください！
NDMF Discord: https://discord.gg/dV4cVpewmM
```

EN:
```text
In addition to features, this release includes various bug fixes.

If something feels off, please reach out on the NDMF Discord!
NDMF Discord: https://discord.gg/dV4cVpewmM
```
