/** The element that scrolls `element`; null when that is the page itself. */
function getScrollParent(element: HTMLElement): HTMLElement | null {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (parent === document.body) return null;
    // "hidden" too: on touch screens a mockup does not scroll by itself, only through its buttons
    if (/auto|scroll|hidden/.test(getComputedStyle(parent).overflowY)) return parent;
  }
  return null;
}

/**
 * Like `scrollIntoView`, but only moves the nearest scrolling box. An invitation shown inside a phone
 * mockup must not drag the page around it along.
 */
export function scrollToElement(element: HTMLElement, isSmooth: boolean): void {
  const parent = getScrollParent(element);
  const behavior = isSmooth ? "smooth" : "auto";
  if (!parent) {
    window.scrollBy({ top: element.getBoundingClientRect().top, behavior });
    return;
  }
  const parentRect = parent.getBoundingClientRect();
  // A mockup is drawn smaller than its real size, while `scrollTop` counts real pixels
  const scale = parentRect.height / parent.offsetHeight || 1;
  const distance = (element.getBoundingClientRect().top - parentRect.top) / scale;
  parent.scrollBy({ top: distance, behavior });
}
