/* 由 lib/catalog.js 生成 docs/组件手册.md。用法：node docs/build.js */
const fs = require('fs'), path = require('path'), C = require('../lib/catalog.js');
let o = `# 组件手册\n\n共 ${C.list.length} 个组件。本文件由 \`lib/catalog.js\` 自动生成，请不要直接修改。\n\n使用前先读 \`AGENTS.md\`。所有组件自动初始化，读写值用 \`el.lg.value\`，监听 \`lg:change\` 和 \`lg:input\`。\n\n## 目录\n\n`;
for (const c of C.cats) o += `- **${c}**：${C.list.filter(i => i.cat === c).map(i => `${i.n} \`${i.id}\``).join('、')}\n`;
for (const c of C.cats) { o += `\n## ${c}\n`; for (const i of C.list.filter(i => i.cat === c)) { o += `\n### ${i.n}（${i.id}）\n\n${i.note}\n\n\`\`\`html\n${i.html}\n\`\`\`\n`; if (i.js) o += `\n\`\`\`js\n${i.js}\n\`\`\`\n`; } }
fs.writeFileSync(path.join(__dirname, '组件手册.md'), o); console.log('已生成', C.list.length, '个组件');
