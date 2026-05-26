export function scrollToBottom(el: HTMLElement) {
  el.scrollTo({
    top: el.scrollHeight,
  });
}
