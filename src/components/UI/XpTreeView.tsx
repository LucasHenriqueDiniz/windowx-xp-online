"use client";

import Image from "next/image";

export interface XpTreeNode {
  id: string;
  label: string;
  icon?: string;
  children?: XpTreeNode[];
  defaultExpanded?: boolean;
  href?: string;
  onSelect?: () => void;
}

interface XpTreeViewProps {
  nodes: XpTreeNode[];
}

function TreeLabel({ node, branch = false }: { node: XpTreeNode; branch?: boolean }) {
  const content = (
    <>
      {node.icon ? <Image src={node.icon} alt="" width={16} height={16} /> : null}
      <span>{node.label}</span>
    </>
  );

  if (branch) {
    return <span className="xp-ui-tree-view__label">{content}</span>;
  }

  return (
    <a
      href={node.href ?? "#"}
      className="xp-ui-tree-view__label"
      onClick={(event) => {
        if (!node.href) {
          event.preventDefault();
        }

        node.onSelect?.();
      }}
    >
      {content}
    </a>
  );
}

function TreeItem({ node }: { node: XpTreeNode }) {
  const hasChildren = Boolean(node.children?.length);

  if (hasChildren) {
    return (
      <li>
        <details open={node.defaultExpanded ?? true}>
          <summary>
            <TreeLabel node={node} branch />
          </summary>
          <ul>
            {node.children?.map((child) => (
              <TreeItem key={child.id} node={child} />
            ))}
          </ul>
        </details>
      </li>
    );
  }

  return (
    <li>
      <TreeLabel node={node} />
    </li>
  );
}

export default function XpTreeView({ nodes }: XpTreeViewProps) {
  return (
    <ul className="tree-view" data-xp-native="tree-view">
      {nodes.map((node) => (
        <TreeItem key={node.id} node={node} />
      ))}
    </ul>
  );
}
