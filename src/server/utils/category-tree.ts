export type CategoryRow = { id: string; name: string; slug: string; parentId: string | null };

export type CategoryNode = {
  id: string;
  name: string;
  slug: string;
  /** Products in this category and all of its descendants. */
  count: number;
  children: CategoryNode[];
};

/** Builds a tree from flat rows. `counts` maps category id to its own product count. */
export function buildCategoryTree(rows: CategoryRow[], counts: Map<string, number>): CategoryNode[] {
  const nodes = new Map<string, CategoryNode>(
    rows.map((row) => [row.id, { id: row.id, name: row.name, slug: row.slug, count: 0, children: [] }]),
  );
  const roots: CategoryNode[] = [];

  for (const row of rows) {
    const node = nodes.get(row.id)!;
    const parent = row.parentId ? nodes.get(row.parentId) : undefined;
    (parent ? parent.children : roots).push(node);
  }

  const rollUp = (node: CategoryNode): number => {
    node.count = (counts.get(node.id) ?? 0) + node.children.reduce((sum, child) => sum + rollUp(child), 0);
    return node.count;
  };
  roots.forEach(rollUp);

  return roots;
}

/** Root-to-node path for the given slug, or null when it does not exist. */
export function findCategoryPath(tree: CategoryNode[], slug: string): CategoryNode[] | null {
  for (const node of tree) {
    if (node.slug === slug) return [node];
    const below = findCategoryPath(node.children, slug);
    if (below) return [node, ...below];
  }
  return null;
}

/** The node's own id plus every descendant id. */
export function collectCategoryIds(node: CategoryNode): string[] {
  return [node.id, ...node.children.flatMap(collectCategoryIds)];
}
