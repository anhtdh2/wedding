import * as React from "react";

/** Shows a long list one page at a time, starting over when `listKey` changes. */
export function useShowMore<T>(items: T[], pageSize: number, listKey = "") {
  const [state, setState] = React.useState({ listKey, count: pageSize });
  const count = state.listKey === listKey ? state.count : pageSize;
  return {
    shown: items.slice(0, count),
    remaining: Math.max(0, items.length - count),
    showMore: () => setState({ listKey, count: count + pageSize }),
  };
}
