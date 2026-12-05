/** Artalk 评论区皮肤增强：仿 Twikoo 输入框标签 + 字数统计。 */
export function enhanceArtalkSkin(root: ParentNode = document): void {
  const editor = root.querySelector<HTMLElement>('.atk-main-editor');
  if (!editor || editor.dataset.skinEnhanced === 'true') return;
  editor.dataset.skinEnhanced = 'true';

  // 输入框标签：用 data-label 供 CSS ::before 显示「昵称/邮箱/网址」
  const fields: Array<[string, string, string]> = [
    ['.atk-name', '昵称', '必填'],
    ['.atk-email', '邮箱', '必填'],
    ['.atk-link', '网址', '选填'],
  ];
  fields.forEach(([sel, label, ph]) => {
    const input = editor.querySelector<HTMLInputElement>(sel);
    if (!input || input.parentElement?.classList.contains('atk-field-wrap')) return;
    // input 不支持伪元素，包一层 wrapper 用 ::before 显示加粗标签
    const wrap = document.createElement('span');
    wrap.className = 'atk-field-wrap';
    wrap.dataset.label = label;
    input.parentNode?.insertBefore(wrap, input);
    wrap.appendChild(input);
    input.placeholder = ph;
  });

  // 字数统计：在文本框右下角显示「N/500」
  const wrap = editor.querySelector<HTMLElement>('.atk-textarea-wrap');
  const textarea = editor.querySelector<HTMLTextAreaElement>('.atk-textarea');
  if (wrap && textarea) {
    const counter = document.createElement('span');
    counter.className = 'atk-char-count';
    counter.textContent = '0/500';
    wrap.appendChild(counter);
    const max = textarea.maxLength > 0 ? textarea.maxLength : 500;
    const update = () => {
      counter.textContent = `${textarea.value.length}/${max}`;
    };
    textarea.addEventListener('input', update);
    update();
  }
}
