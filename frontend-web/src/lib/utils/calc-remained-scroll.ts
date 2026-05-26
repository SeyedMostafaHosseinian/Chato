export function calcRemainedScroll(el: HTMLElement): number {
  return el?.scrollHeight - el?.offsetHeight - el?.scrollTop;
}
