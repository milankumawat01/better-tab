export function safeMarkup(markup) {
  const template = document.createElement('template');
  template.setHTML(markup, { sanitizer: {} });
  return template.content;
}
