# 将 PPT 文案对齐用户原稿表达

## 背景与目标
- 用户反馈当前文案与原稿差距较大，希望重新对齐到其原始表达与叙事风格。
- 目标是在不改变现有布局与样式的前提下，让 8 页内容更贴近用户原文语气与逻辑顺序。

## 约束与原则
- 保持页面结构、样式类名、交互逻辑不变，仅调整文案内容与页级描述。
- 优先保留用户原句风格，减少过度抽象与模板化表达。
- 同步完成项目认知与文档索引更新，保证变更可追溯。

## 阶段与 TODO
- [x] 对照用户原文逐页重排内容结构与语气。
- [x] 重写 `index.html` 8 页标题、正文、备注文案。
- [x] 更新 `AGENTS.md` 项目认知。
- [x] 更新 `.agentdocs/index.md` 索引与关键记忆。
- [x] 记录完整 diff 留痕。

## 关键风险
- 文案更贴近口语后，个别页文字密度上升，需关注小屏显示拥挤风险。
- 附录中的仓库地址仍为占位描述，演讲前需补全实际链接。

## 当前进展
- 已完成 8 页文案“原话风格”对齐，叙事顺序贴合用户原稿。
- 已保留原布局与动画触发逻辑，不影响交互能力。

## 代码变更
- index.html
```diff
diff --git a/index.html b/index.html
index ae5d0f6..296583c 100644
--- a/index.html
+++ b/index.html
@@ -22,8 +22,8 @@
 
     <header class="topbar">
       <div class="deck-meta">
-        <p class="deck-kicker">Prompt × Agent Sharing</p>
-        <h1>从提示词到工作流：我的 AI 协作实践</h1>
+        <p class="deck-kicker">Prompt Sharing Draft</p>
+        <h1>提示词、Skills 与 AI Workflow：我的实践分享</h1>
       </div>
       <div class="control-group">
         <button id="prevBtn" class="btn">上一页</button>
@@ -43,157 +43,161 @@
       </aside>
 
       <section class="slides-stage" id="slidesStage" aria-live="polite">
-        <article class="slide is-active" data-title="前言：先交代边界" data-note="先说明时间紧、准备有限，再明确希望得到建议。">
+        <article class="slide is-active" data-title="前言：先抛砖引玉" data-note="先说明准备边界，再邀请大家直接提建议。">
           <p class="slide-tag reveal">01 前言</p>
-          <h2 class="slide-title">先说明三件事：时间紧、准备不充分、欢迎高手指点</h2>
+          <h2 class="slide-title">作为第一个分享者：希望打开视野，也欢迎高手指点</h2>
           <p class="lead reveal">
-            作为第一个分享者，我更希望先打开视野、抛砖引玉；如果讲得不够完整，也期待大家直接指出问题。
+            其实这周时间比较紧张，准备不太充分，有点担心没讲好；既然是分享，我也真心希望有高手提出建议。
+          </p>
+          <p class="lead reveal">
+            原本准备分享“怎么用 AI 开发游戏”，但游戏内容太多也担心和本次主题关系不大，所以这部分只带过；如果你对我的游戏感兴趣，可以私聊我。
           </p>
           <div class="metric-grid reveal">
             <div>
-              <p class="metric-value">第 1 位</p>
-              <p class="metric-label">首位分享，目标是开启讨论</p>
+              <p class="metric-value">定位</p>
+              <p class="metric-label">第一个分享者，先抛砖引玉</p>
             </div>
             <div>
-              <p class="metric-value">这 周</p>
-              <p class="metric-label">准备时间较紧，先讲核心方法</p>
+              <p class="metric-value">主题</p>
+              <p class="metric-label">提示词设计与实战玩法</p>
             </div>
             <div>
-              <p class="metric-value">私 聊</p>
-              <p class="metric-label">游戏开发细节不展开，感兴趣可交流</p>
+              <p class="metric-value">互动</p>
+              <p class="metric-label">欢迎现场补充与会后交流</p>
             </div>
           </div>
         </article>
 
-        <article class="slide" data-title="提示词：全局设计" data-note="先讲自然语言模糊性，再讲上下文窗口限制与应对。">
+        <article class="slide" data-title="提示词：全局设计" data-note="先讲自然语言模糊性，再讲上下文长度限制与应对。">
           <p class="slide-tag reveal">02 提示词</p>
           <h2 class="slide-title">怎么设计提示词：全局提示词 + Agent 历史文档</h2>
           <div class="dual-column reveal">
             <div class="card">
-              <h3>为什么要这样设计</h3>
+              <h3>问题本质</h3>
               <ul>
-                <li>自然语言天然有模糊地带，容易理解偏差</li>
-                <li>上下文长度有限，约束条件容易被冲掉</li>
-                <li>单轮 Prompt 难以稳定复现复杂任务</li>
+                <li>自然语言本身是模糊的，很难完全没有歧义</li>
+                <li>上下文长度有限，关键信息可能被覆盖或遗失</li>
+                <li>多轮任务里目标容易漂移，输出不稳定</li>
               </ul>
             </div>
             <div class="card">
-              <h3>我的实践做法</h3>
+              <h3>我的方法</h3>
               <ul>
-                <li>全局提示词统一目标、边界、输出风格</li>
-                <li>Agent 历史文档沉淀决策与约束记忆</li>
-                <li>每次任务只补充差量信息，降低漂移</li>
+                <li>全局提示词：统一目标、边界、输出格式</li>
+                <li>Agent 历史文档：沉淀决策过程与关键记忆</li>
+                <li>每轮只补充差量信息，降低对话漂移</li>
               </ul>
             </div>
           </div>
         </article>
 
-        <article class="slide" data-title="Prompt 池：多思维模式" data-note="可按角色拆，也可按思维方式拆；这里重点讲思维模式。">
-          <p class="slide-tag reveal">03 Prompt 池</p>
-          <h2 class="slide-title">把 AI 拆成“思维模式”，形成可切换的 Prompt Skills</h2>
+        <article class="slide" data-title="拆解 AI：多思维模式" data-note="你可以按职业或业务拆解；我更偏向按思维模式拆。">
+          <p class="slide-tag reveal">03 拆解</p>
+          <h2 class="slide-title">把 AI 拆成思维模式，形成一个 Prompt 池</h2>
           <div class="quad-grid reveal">
             <div class="quad-item">
-              <h3>发散思维</h3>
-              <p>`divergent-thinking`：适合开放问题，探索平行方案。</p>
+              <h3>发散模式</h3>
+              <p>脑洞模式：适合开放问题，创造平行世界。</p>
             </div>
             <div class="quad-item">
-              <h3>逻辑分析</h3>
-              <p>`logical-analysis`：适合单路径推理，追求精确结论。</p>
+              <h3>逻辑模式</h3>
+              <p>适合单路径推理，目标是得到更精确结论。</p>
             </div>
             <div class="quad-item">
-              <h3>批判思维</h3>
-              <p>`critical-review`：用于找问题、纠错、突破思维定式。</p>
+              <h3>批判模式</h3>
+              <p>用于发现问题、纠错，以及打破思维定式。</p>
             </div>
             <div class="quad-item">
-              <h3>系统思维</h3>
-              <p>关注全局依赖与反馈回路，适合复杂协同任务。</p>
+              <h3>角色模式</h3>
+              <p>也可按设计师、产品经理或业务板块拆解，形成多角色协作。</p>
             </div>
           </div>
         </article>
 
-        <article class="slide" data-title="可能性：Multi-Agent" data-note="这里强调“人格分裂”是可控协同，不是随机发挥。">
-          <p class="slide-tag reveal">04 可能性</p>
-          <h2 class="slide-title">当 Prompt 池可编排后：从单助手到 Multi-Agent 协同</h2>
+        <article class="slide" data-title="Skills：Prompt Skills" data-note="这一页重点是把 Prompt 池变成可切换、可协同的技能体系。">
+          <p class="slide-tag reveal">04 Skills</p>
+          <h2 class="slide-title">结合 Prompt 池：有没有可能直接做成 Prompt Skills？</h2>
           <div class="timeline reveal">
             <div class="timeline-item">
-              <p class="timeline-title">拆解方式</p>
-              <p>可按思维模式、职业角色或业务板块拆分 Agent。</p>
+              <p class="timeline-title">divergent-thinking</p>
+              <p>发散思维：脑洞模式，适合开放问题与多解探索。</p>
             </div>
             <div class="timeline-item">
-              <p class="timeline-title">并行产出</p>
-              <p>同一问题让多个 Agent 同时给出候选方案。</p>
+              <p class="timeline-title">logical-analysis</p>
+              <p>逻辑分析：单路径推理，输出更可验证的结论。</p>
             </div>
             <div class="timeline-item">
-              <p class="timeline-title">互评收敛</p>
-              <p>用批判型 Agent 做审核，淘汰弱方案并补漏。</p>
+              <p class="timeline-title">critical-review</p>
+              <p>批判思维：找问题、纠错，突破原有思维定式。</p>
             </div>
             <div class="timeline-item">
-              <p class="timeline-title">沉淀复用</p>
-              <p>把有效 Prompt 回收进池子，形成持续进化体系。</p>
+              <p class="timeline-title">更多模式？</p>
+              <p>欢迎大家补充新的思维技能，一起扩展这个 skills 池。</p>
             </div>
           </div>
         </article>
 
-        <article class="slide" data-title="冰山之下：广度与深度" data-note="后半部分偏抛砖引玉，重点展示可延展空间。">
+        <article class="slide" data-title="冰山之下：广度与深度" data-note="本次主题已讲完，后面主要抛砖引玉，看还有哪些可能性。">
           <p class="slide-tag reveal">05 冰山</p>
-          <h2 class="slide-title">冰山之下：多线程（广度）与自动化（深度）</h2>
+          <h2 class="slide-title">AI 的世界足够大和精彩：台上展示只是冰山一角</h2>
           <div class="dual-column reveal">
             <div class="card card-strong">
               <h3>多线程（广度）</h3>
-              <p>结合 Git Worktree 与脑洞技能，并行开发多个版本，像在平行宇宙里同时试错。</p>
+              <p>可结合 Git Worktree + 脑洞 skills 并行开发多分支，像在平行宇宙里同时试错与交付多个版本。</p>
             </div>
             <div class="card card-strong">
               <h3>自动化（深度）</h3>
-              <p>把分析、改码、测试、评分串成 AI Workflow，中途尽量减少人工介入。</p>
+              <p>把分析、改码、测试、评分串成 AI Workflow，做“永动机”式生产，中途尽量减少人工介入。</p>
             </div>
           </div>
           <div class="callout reveal">
-            <p>关键词：平行宇宙、永动机、自博弈系统、低配版强化学习。</p>
+            <p>关键词：【平行宇宙】【永动机】【AI Workflow】</p>
           </div>
         </article>
 
-        <article class="slide" data-title="自动化案例：从脚本到自进化" data-note="从身边问题切入，比抽象概念更容易共鸣。">
+        <article class="slide" data-title="自动化案例：从脚本到自博弈" data-note="从身边问题切入，再过渡到代码自进化闭环。">
           <p class="slide-tag reveal">06 自动化</p>
-          <h2 class="slide-title">从日常脚本到代码自进化：自动化可以做什么？</h2>
+          <h2 class="slide-title">从自动化脚本到低配强化学习：把闭环跑起来</h2>
           <div class="phase-grid reveal">
             <div class="phase-card">
-              <p class="phase-name">日常效率</p>
+              <p class="phase-name">日常痛点</p>
               <p class="phase-title">自动抢会议室</p>
-              <p>把高频、重复、争抢型流程脚本化，减少无效消耗。</p>
+              <p>抢会议室很麻烦，不如写脚本自动化执行，减少高频重复劳动。</p>
             </div>
             <div class="phase-card">
-              <p class="phase-name">团队协作</p>
+              <p class="phase-name">团队痛点</p>
               <p class="phase-title">吃饭推荐脚本</p>
-              <p>自动推荐每日选项，降低“吃什么”决策成本。</p>
+              <p>干饭小分队每天“吃什么”难决策，可用脚本自动推荐目标。</p>
             </div>
             <div class="phase-card">
-              <p class="phase-name">工程演化</p>
+              <p class="phase-name">自博弈系统</p>
               <p class="phase-title">Code Evolution System</p>
-              <p>AI 分析→自动改码→自动测试→评分→下一轮，用于持续优化 caseMind 性能。</p>
+              <p>项目代码→AI 分析→优化建议→自动改码→自动测试/评分→下一轮；可每 7 小时自动触发一次。</p>
             </div>
           </div>
         </article>
 
-        <article class="slide" data-title="启发：人和 AI 的关系" data-note="这一页先给观点，再解释为什么。">
+        <article class="slide" data-title="启发：人和 AI 的关系" data-note="这一页是观点表达，欢迎直接反驳和补充。">
           <p class="slide-tag reveal">07 启发</p>
-          <h2 class="slide-title">我的判断：AI 不会减少任务，只会放大能力与欲望</h2>
+          <h2 class="slide-title">AI 真的能解放生产力吗？我当前的答案是：不完全是</h2>
           <div class="checklist reveal">
-            <p><span>生产力悖论</span> AI 能力膨胀常常伴随目标膨胀，一天可能要做更多事。</p>
-            <p><span>职业定位</span> 面对 AI 时代，更像“一人成军”，要懂前端、后端、设计与调度。</p>
-            <p><span>实践成本</span> 思考能力逐渐接近动手能力，想法可以更快落地成原型。</p>
-            <p><span>协作模式</span> 从前后端分离回到端到端协作，技术形态仍在高速演进。</p>
+            <p><span>生产力悖论</span> AI 能力的膨胀，往往伴随人类欲望的膨胀，一天可能要做 10 件事。</p>
+            <p><span>职业定位</span> 我更倾向把 AI 看成赋能：让我们有“一人成军”的能力边界。</p>
+            <p><span>实践成本</span> 思考型玩家优势更大，你负责思考，AI 负责快速落地。</p>
+            <p><span>合作模式</span> 协作形态可能从前后端分离，再回到端到端“一把梭”。</p>
+            <p><span>技术演进</span> 形态变化很快（例如近期热门的 openclaw），很多只是阶段性形态。</p>
           </div>
         </article>
 
-        <article class="slide" data-title="收尾：附录与交流" data-note="留好仓库地址与扩展话题，引导会后交流。">
+        <article class="slide" data-title="收尾：案例与附录" data-note="先点到案例，再给仓库地址，最后引导会后深入交流。">
           <p class="slide-tag reveal">08 收尾</p>
-          <h2 class="slide-title">抛砖引玉：欢迎补充更多思维模式与自动化想法</h2>
+          <h2 class="slide-title">抛砖引玉：台上到这里，更多概念欢迎会后深聊</h2>
           <ol class="action-list reveal">
-            <li>附录一：`ai-ppt` 本次分享仓库地址（现场补充具体链接）。</li>
-            <li>附录二：标题动画库 `poem-text-animator` 引用地址（现场补充）。</li>
-            <li>会后交流：GameX / MusicX / BookX 等概念原型，感兴趣可私聊。</li>
+            <li>案例：GameX（什么是游戏）、MusicX（什么是音乐）、BookX（什么是书）等概念重构原型。</li>
+            <li>附录一：ai-ppt（本次分享 PPT 的仓库地址）。</li>
+            <li>附录二：动画库（本次分享中引入的动画库地址）。</li>
           </ol>
-          <p class="closing reveal">谢谢，期待大家的建议，也欢迎继续共创。</p>
+          <p class="closing reveal">注重现实实用的看个乐子，喜欢概念创新的欢迎私聊，期待大家继续补充。</p>
         </article>
       </section>
     </main>
```

- AGENTS.md
```diff
diff --git a/AGENTS.md b/AGENTS.md
index 1c1d225..5c8af32 100644
--- a/AGENTS.md
+++ b/AGENTS.md
@@ -22,3 +22,8 @@
 - 在不改变布局和样式类名的前提下，已完成 `index.html` 8 页文案的整体重写，主题从“通用 AI 分享模板”切换为“提示词 + Skills + 自动化工作流实践”。
 - 页级元信息（`data-title`、`data-note`）已与新叙事同步更新，目录导航与演讲备注继续可用。
 - 当前内容结构包含：前言边界说明、全局提示词方法、Prompt 池思维模式、Multi-Agent 可能性、冰山之下（多线程/自动化）、自动化案例、个人启发、附录与交流。
+
+### 2026-03-13 15:48 文案原稿对齐认知
+- 用户更偏好“原话风格”而非抽象化总结，文案重写需要优先保留口语表达与现场互动感。
+- 在保持原布局不变前提下，8 页内容已按“前言→提示词→思维拆解→skills→冰山→自动化→启发→附录”顺序贴近用户原稿。
+- 叙事语气调整为“抛砖引玉 + 邀请补充 + 会后私聊扩展”，减少模板化表达。
```

- .agentdocs/index.md
```diff
diff --git a/.agentdocs/index.md b/.agentdocs/index.md
index 2337db7..d34167d 100644
--- a/.agentdocs/index.md
+++ b/.agentdocs/index.md
@@ -1,11 +1,13 @@
 # Agent Docs 索引
 
 ## 当前变更文档
+`workflow/20260313154834-align-content-with-user-copy.md` - 将 8 页文案按用户原始口吻与叙事顺序重新对齐
 `workflow/20260313152742-rewrite-prompt-sharing-content.md` - 按“提示词/skills/自动化”思路重写整套 PPT 标题与内容
 `workflow/20260313141906-init-ai-share-ppt.md` - 搭建 AI 分享前端 PPT 初始版本（零依赖）
 `workflow/20260313143542-add-poem-title-animation.md` - 接入 poem-text-animator，为每页标题增加逐字动画
 
 ## 读取场景
+- 需要将“被改写过于抽象的 PPT 文案”重新拉回用户原话风格时。
 - 需要快速查看“同一套布局下如何替换成个人分享叙事”的内容改写示例时。
 - 需要快速了解本项目第一版的技术选型、页面结构与交互能力时。
 - 需要追溯首版代码落盘明细与可验证测试步骤时。
@@ -13,6 +15,7 @@
 - 需要了解标题动画如何接入、如何调整节奏与预设样式时。
 
 ## 关键记忆
+- 文案方向有冲突时，优先贴近用户原始表达与叙事意图，再做版式适配压缩。
 - 页面布局与样式保持稳定时，可通过替换 `index.html` 文案快速切换分享主题。
 - 当前项目为零依赖静态前端方案，核心入口文件是 `index.html`。
 - 幻灯片交互由 `src/main.js` 管理，样式系统在 `src/styles.css`。
```

## 测试用例
### TC-001 原稿语气对齐检查
- 类型：内容测试
- 优先级：高
- 关联模块：`index.html` 文案
- 前置条件：页面可正常打开
- 操作步骤：
1. 逐页核对标题与正文是否保留“抛砖引玉、欢迎补充、会后私聊”等原稿语气
2. 检查“提示词/skills/冰山/自动化/启发/附录”顺序是否一致
- 预期结果：
- 页面叙事顺序与用户原稿一致
- 关键表达与原稿语气一致
- 是否通过：待验证

### TC-002 布局稳定性回归
- 类型：界面测试
- 优先级：中
- 关联模块：`index.html`、`src/styles.css`
- 前置条件：桌面端与移动端均可预览
- 操作步骤：
1. 逐页翻页检查文本是否溢出、遮挡
2. 检查目录导航、页码进度、标题动画是否正常
- 预期结果：
- 无明显布局破坏
- 翻页与动画行为保持正常
- 是否通过：待验证
