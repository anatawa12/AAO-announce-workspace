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
- 自動Freeze BlendShapeが強化
- Merge Material / Max Texture Size
- Animator最適化がさらに強化

詳しくはこちら:
https://vpm.anatawa12.com/avatar-optimizer/ja/docs/changelog/#1.9.0
```

### Tweet 1 (EN) + Image 1 (overview)

```text
Thanks for waiting!
I've released #AvatarOptimizer v1.9.0!

Key updates:
- Improved Auto Freeze for BlendShapes
- Merge Material + Max Texture Size
- Stronger Animator optimizations

See details here:
https://vpm.anatawa12.com/avatar-optimizer/en/docs/changelog/#1.9.0
```

Image idea:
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

### Tweet 2 (Feature: Auto Freeze BlendShape improvements) + Image 3

JP:
```text
【BlendShapeの自動削除がさらに強化】
重みが 0〜1 の間でアニメーションするレイヤーがあっても、BlendShapeを削減できるようになりました！

これまで削除されなかったアバターでも、BlendShapeの負荷が減るようになります！
```

EN:
```text
[Auto Freeze BlendShapes got smarter]
AAO can now freeze BlendShapes even when a layer's weight is animated between 0 and 1!

More avatars can benefit from BlendShape reduction, even those that couldn't be optimized before!
```

Image idea:
- Inspector screenshot of Auto Freeze BlendShape settings
- A tiny overlay caption:
  - JP: "weight 0..1 のレイヤーがあっても対応ケース増"
  - EN: "More cases supported (incl. layer weight 0..1)"
- Optional: before/after of BlendShape curves removed/frozen (small)

---

### Tweet 3 (Feature: PhysBone auto-merge when not grabbable) + Image 4

JP:
```text
【PhysBoneの自動マージがより便利に】
掴めない PhysBone をAAO が自動的にマージするようになりました！
```

EN:
```text
[PhysBone auto-merge when not grabbable]
AAO can now automatically merge PhysBones that aren't grabbable!
```

Image idea:
- Hierarchy screenshot:
  - Before: many PhysBone components
  - After: merged PhysBone (1 component)
- Caption:
  - JP: "掴み要素が無い PhysBone は自動マージ"
  - EN: "Auto-merge when nothing is grabbable"

---

### Tweet 4 (Feature: Remove Mesh supports Basic Mesh) + Image 5

JP:
```text
【Remove Mesh が Basic Mesh にも対応】
Remove Mesh By Mask, Remove Mesh By Box などの Remove Mesh 系コンポーネントが、
SkinnedMesh だけでなく Basic Mesh でも使えるようになりました！
```

EN:
```text
[Remove Mesh now supports Basic Meshes]
Remove Mesh components such as Remove Mesh By Mask and Remove Mesh By Box now work on some Basic Meshes too, not only on Skinned Mesh Renderers.
```

Image idea:
- Screenshot showing Mesh Renderer (basic mesh) with a Remove Mesh component working
- If possible, show mask/preview overlay
- Caption:
  - JP: "Basic Mesh も一部対応"
  - EN: "Basic Mesh support (some cases)"

---

### Tweet 5 (Feature: New Merge Material + Max Texture Size)

JP:
```text
【マテリアル統合が新しく】
Merge ToonLit Material を刷新して「Merge Material」コンポーネントを追加しました！
複数マテリアルを1つにまとめ、lilToon / ToonStandard など幅広いシェーダーに対応します。
（Merge ToonLit Material は非推奨となり、遠い将来削除される予定です）
```

EN:
```text
[Revised Merging Materials]
We revamped Merge ToonLit Material and added the new "Merge Material" component!

This component supports many shaders including lilToon and ToonStandard.

(Merge ToonLit Material is deprecated and will be removed in the distant future)
```

Image idea:
- Before/after material slots:
  - Before: multiple material slots
  - After: single merged material
- Add small icons/text for supported shaders:
  - "lilToon" / "ToonStandard" / "etc."
- If you need to mention deprecation without text bloat, just put:
  - "Merge ToonLit Material: deprecated"
- Optional additional panel: Max Texture Size inspector

---

### Tweet 6 (Feature: Animator Optimizer upgrades) + Image 2

JP:
```text
【Animator最適化がさらに強化】
AAO: Avatar Optimizer 1.9.0 では Entry/Exit -> 1D BlendTree が強化されました！

Motion Timeの対応追加や、直線的なEntry/Exitの対応、条件におけるGreater・Lessの対応など、より多くの条件・構成に対応しています。
```

EN:
```text
[Animator optimizations]
AAO: Avatar Optimizer 1.9.0 has stronger Entry/Exit -> 1D BlendTree optimizations!

It now supports Motion Time in states (when shared across states), linear Entry/Exit patterns, and Greater/Less transition conditions.
```

Image idea:
- Prefer a simple "before -> after" diagram:
  - Left: crowded Animator graph (many states/transitions)
  - Right: simplified graph with Entry/Exit style optimization (fewer transitions)
- Small callouts (keep text minimal):
  - "Complete Graph -> Entry/Exit"
  - "Entry/Exit -> 1D BlendTree"

---

### Tweet 7 (Feature: Max Texture Size)

JP:
```text
【テクスチャ最大サイズ制限機能追加】
新たに Max Texture Size コンポーネントを追加しました！

指定したサイズを超えるテクスチャを、効率的に縮小することで、VRAM使用量を削減します！
```

EN:
```text
[New Max Texture Size component]
We added the Max Texture Size component!

Max Texture Size component efficiently downsizes textures that exceed the specified size, reducing VRAM usage!
```

Image idea:
- Inspector screenshot of Max Texture Size component, with new / old size settings
- Optional: before/after texture size comparison (small)

### Tweet 8 (Feature: Linting + Metrics)

JP:
```text
【ミスの検出と最適化結果表示】
比較的多くあるアバターの設定ミスを検出する機能を追加しました！

また、最適化結果のサマリが表示されるようになり、AAOの効果が一目でわかるようになりました。
```

EN:
```text
[Detecting mistakes + showing optimization results]
We added features to detect common avatar configuration mistakes and to show an optimization summary, making AAO's effects easy to see at a glance.
```

Image idea:
- 2-panel image works well:
  1) Console screenshot: optimization summary
  2) Linting warning in inspector or console
- A small note:
  - JP: "設定ミスの検出機能追加"
  - EN: "Detect common configuration mistakes"

### Tweet 9 (Feature: Bug report window + APIs)

JP:
```text
【バグ報告支援機能追加】
バグ報告で使用するデータ収集ウィンドウを追加しました。
不具合報告時に必要な情報を簡単に収集できます。
AAOのバグ報告時に使用していただけるとありがたいです。
```

EN:
```text
[Bug report support feature]
We added a "Bug Report Helper" that collects necessary data for bug reports.
It makes it easy to collect necessary information when reporting issues.
It would be helpful if you could use it when reporting AAO bugs.
```

Image idea:
- Screenshot of Bug Report Helper window
- Small caption:
  - JP: "バグ報告用データ収集ウィンドウ追加"
  - EN: "Bug report data collection window added"

---

### Final tweet (Support / bug reports)

JP:
```text
これらの新機能に加えて、各種バグ修正や、いくつかのAPI追加が含まれます

不具合かも？と思ったら NDMF Discord などで気軽に連絡ください！
NDMF Discord: https://discord.gg/dV4cVpewmM
```

EN:
```text
In addition to features, this release includes various bug fixes and some API additions.

If something feels off, please reach out on the NDMF Discord!
NDMF Discord: https://discord.gg/dV4cVpewmM
```
