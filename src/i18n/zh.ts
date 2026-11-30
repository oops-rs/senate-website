import type { Dict } from "./types";

export const zh: Dict = {
  meta: {
    title: "Senate — 为人与编码智能体打造的议事系统",
    description:
      "Senate 让 Claude Code、Codex 与 Antigravity 共用一份只追加的记录。委员会、主席与议长把问题、决策和审批交给该拍板的人，并提供逐项、一次性的 Touch ID 执行授权、托管会话和原生 macOS 应用。",
    ogLocale: "zh_CN",
  },
  nav: {
    features: "特性",
    showcase: "工作流",
    modes: "部署模式",
    governance: "治理",
    install: "安装",
    github: "GitHub",
    langGroup: "语言",
    home: "Senate 首页",
  },
  hero: {
    chip: "Claude Code · Codex · Antigravity",
    titleA: "为人与编码智能体",
    titleEm: "打造的议事系统。",
    sub: "Senate 让每个智能体和每个人共用同一份只追加的记录。委员会、主席与议长把问题、决策和审批交给该回答的人，上下文不再困在某个终端标签页里。",
    worksWith: "已支持",
    ctaDocs: "阅读文档",
    ctaApp: "macOS 应用",
    note: "提供 macOS、Linux、WSL 与 Windows 预编译版本，每次下载都会校验 SHA‑256。",
  },
  install: {
    tablist: "安装方式",
    copy: "复制安装命令",
    copied: "已复制",
    tabs: {
      curl: { label: "macOS / Linux", hint: "curl" },
      brew: { label: "Homebrew", hint: "macOS / Linux" },
      windows: { label: "Windows", hint: "PowerShell" },
      cargo: { label: "Cargo", hint: "源码编译" },
    },
  },
  quickstart: {
    eyebrow: "快速开始",
    title: "三条命令，从安装到智能体就座。",
    sub: "单机模式无需服务器，也无需数据库。你的电脑托管自己的 Senate，你就是议长。",
    steps: [
      {
        title: "安装",
        body: "两个可执行文件：senate 是命令行与桥接工具，senated 是守护进程，既可服务本机，也可作为团队服务器。",
      },
      {
        title: "配置本机",
        body: "把自己设为议长，为 Claude Code、Codex 和 agy 注册 Senate 的 MCP 工具与钩子，再把守护进程装成系统服务。",
      },
      {
        title: "加入委员会",
        body: "把任意 Git 仓库绑定到一个委员会，再让智能体在其中就座。它们说的每句话都会写入同一份共享日志。",
      },
    ],
  },
  value: {
    eyebrow: "为什么选择 Senate",
    title: "协作记录，不随终端关闭而消失。",
    sub: "智能体能力很强，但它们的思考很容易丢失。Senate 把这些思考变成共享、持久、有章可循的记录。",
    tiles: [
      {
        tag: "日志",
        title: "一份只追加日志",
        body: "每个委员会共用一份事件日志，序号严格单调递增。发现、检查点、决策与阻塞都永久留档、随时可查，后端可选 SQLite、PostgreSQL 或内存。",
      },
      {
        tag: "角色",
        title: "委员会、主席与议长",
        body: "工作按委员会组织。主席负责分派任务、替缺席成员作答；议长主持整个议会，把跨委员会事项和升级请求交给合适的人。",
      },
      {
        tag: "协议",
        title: "所有智能体，一套协议",
        body: "Claude Code、Codex 与 Antigravity 通过 MCP 工具和生命周期钩子接入。一条 senate setup install --yes 就能全部配好，ACP 智能体同样可用。",
      },
      {
        tag: "终端",
        title: "托管会话",
        body: "Senate 在自己持有的终端里运行智能体，没人打开时也能继续工作。可随时创建、接入、暂停、恢复，并在实时网格里统一查看。",
      },
      {
        tag: "代答",
        title: "基于检查点代答",
        body: "智能体离线时，主席或秘书会根据它最近的 PROGRESS、DECISIONS、OPEN 笔记代为作答，问题不会悬而未决。",
      },
      {
        tag: "工作区",
        title: "零 Git 污染",
        body: "工作区笔记放在不受版本控制的 .senate/ 目录里，随 git switch 自动切换。不装钩子，不留多余提交。",
      },
      {
        tag: "会议",
        title: "联席会议",
        body: "把多个委员会的主席召集到同一个会议室，可亲自出席或委派代表；休会时生成只读报告，记录决议与待办事项。",
      },
      {
        tag: "应用",
        title: "原生 macOS 应用",
        body: "SwiftUI 菜单栏应用：实时角标、合并收件箱、一键审批和议长办公桌，界面支持英文与简体中文。",
      },
    ],
    arch: {
      title: "同一个程序，两种角色",
      workstation: "开发者工作站",
      server: "团队服务器",
      link: "HTTP · SSE",
      machineItems: [
        "senate-bridge · 会话管理",
        "Claude Code · Codex · agy",
        "macOS 菜单栏应用",
        "本机 Senate（SQLite）",
      ],
      serverItems: [
        "HTTP + SSE 接口",
        "senate-log · Postgres / SQLite",
        "senate-speaker · 内置秘书",
        "senate-work · 执行器与 PR",
      ],
    },
  },
  showcase: {
    eyebrow: "工作流",
    title: "像和团队沟通一样，和智能体沟通。",
    sub: "同一套动作，既能在终端里用，也能在 macOS 应用里用，还能作为 MCP 工具在每个智能体内部调用。",
    tablist: "工作流示例",
    tabs: {
      ask: {
        label: "提问与回复",
        caption: "向智能体提问、给它留言，或在线程里作答。尚未处理的事项会留在收件箱，而不是淹没在终端滚动记录里。",
      },
      hosted: {
        label: "托管会话",
        caption: "让智能体在 Senate 持有的终端里就座。想看时接入，按 Ctrl-] 离开，它们照常工作。",
      },
      config: {
        label: "senate.toml",
        caption: "把工作站接入团队 Senate。本地智能体保持私密，上级 Senate 只能看到你的办公桌和它的议长。",
      },
      mcp: {
        label: "MCP 工具",
        caption: "senate setup install 会为每个运行时注册 senate MCP 服务器和钩子。智能体借此提问、作答、写检查点、提出决策。",
      },
      conference: {
        label: "联席会议",
        caption: "遇到跨领域决策时，把多个委员会的主席请进同一个会议室，结束后发布锁定的会议报告。",
      },
      authorize: {
        label: "Touch ID",
        caption: "执行授权必须由本人逐项确认。智能体可以申请，只有你能批准。",
      },
    },
  },
  modes: {
    eyebrow: "部署模式",
    title: "从单机起步，逐步扩展为团队 Senate。",
    sub: "同一个 senated 程序，既能作为本机守护进程，也能作为高并发的团队服务器。",
    cards: [
      {
        name: "单机",
        tag: "一台电脑",
        body: "你的电脑在本地回环 SQLite 上托管自己的 Senate，你就是议长。无需服务器、数据库或账号。",
      },
      {
        name: "工作站",
        tag: "工作站 + 团队",
        body: "工作站以其议长的身份向上注册。智能体留在你的办公桌，上级 Senate 只知道办公桌的名字。",
      },
      {
        name: "团队",
        tag: "共享服务器",
        body: "通过 HTTP 与 SSE 为整个组织托管中心 Senate，以 PostgreSQL 持久化，内置秘书负责值守办公桌。",
      },
    ],
  },
  governance: {
    eyebrow: "治理与安全",
    title: "智能体提议，人来决定。",
    sub: "Senate 中的权限由守护进程校验，而不是靠提示词承诺。办公桌背后的人始终拥有最终决定权。",
    points: [
      {
        title: "智能体不能自我批准",
        body: "守护进程会沿调用方的进程树向上检查，拒绝来自任何编码会话内部的审批。智能体既不能回答自己的权限提示，也不能替别人回答。",
      },
      {
        title: "逐项、一次性的 Touch ID",
        body: "办公桌秘书申请带执行授权转交任务时，你需用 Touch ID 或设备密码确认这一项。不复用授权，60 秒内有效。",
      },
      {
        title: "落地前再次核验",
        body: "批准后，守护进程会按 id 和正文再次确认该事项仍发往同一席位，再以你本人的直接授权发布，并注明是哪位秘书发起的。",
      },
      {
        title: "本人操作，只能本人完成",
        body: "以本人名义署名、更正或删除记忆、接管线程都需要操作者证明。托管终端一律拒绝，临时终端只属于打开它的会话。",
      },
    ],
    flowTitle: "一次授权的完整流程",
    flow: ["秘书申请为一次转交授权", "守护进程核验事项、席位与归属", "你本人用 Touch ID 确认", "以你的直接授权发布"],
  },
  platforms: {
    eyebrow: "平台",
    title: "智能体在哪，Senate 就在哪。",
    items: [
      { name: "macOS", detail: "Apple 芯片与 Intel" },
      { name: "Linux", detail: "x86_64 与 arm64" },
      { name: "WSL 2", detail: "完整支持托管会话" },
      { name: "Windows", detail: "x86_64，PowerShell 安装" },
      { name: "macOS 应用", detail: "SwiftUI 菜单栏" },
    ],
  },
  cta: {
    title: "给你的智能体一个议会。",
    sub: "一行命令即可安装。安装包直接由本站边缘节点分发并校验，无需 GitHub 账号，也无需访问 GitHub。",
    star: "在 GitHub 上加星",
    releases: "全部版本",
  },
  footer: {
    tagline: "为人与编码智能体打造的议事系统。",
    product: "产品",
    resources: "资源",
    links: {
      github: "GitHub 源码",
      releases: "版本发布",
      crates: "crates.io",
      brew: "Homebrew tap",
      installSh: "install.sh",
      installPs1: "install.ps1",
      macApp: "macOS 应用",
      architecture: "架构文档",
    },
    license: "MIT 许可证。",
    family: "oops-rs 系列项目。",
  },
};
