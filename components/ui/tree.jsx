import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ChevronRight, Check, Minus, Circle,Plus } from "lucide-react";

import { Badge } from "@/components/ui/badge";
const TreeNode = ({
  node,
  onCheck,
  onExpand,
  onSelect,
  expandedKeys,
  checkable,
  endContent,
  className,
  showLine,
  selectedKeys,
  isRootNode = false,
  onAddClick,
}) => {
  const { id, label, children, checked, icon, type, font } = node;
  const [isChecked, setIsChecked] = useState(checked || false);
  const [isIndeterminate, setIsIndeterminate] = useState(false);

  const hasChildren = children && children.length > 0;
  const isExpanded = expandedKeys.includes(id);
  const isSelected = selectedKeys?.includes(id);

  // NEW: Recursively check if any child is selected
  const hasSelectedDescendant = (node) => {
    if (!node.children) return false;
    return node.children.some(
      (child) =>
        selectedKeys?.includes(child.id) || hasSelectedDescendant(child)
    );
  };

  const shouldHighlightGroup =
    isRootNode && (isSelected || hasSelectedDescendant(node));

  useEffect(() => {
    setIsChecked(checked || false);
  }, [checked]);

  useEffect(() => {
    const someChecked = children?.some((child) => child.checked);
    const allChecked = children?.every((child) => child.checked);
    setIsIndeterminate(someChecked && !allChecked);
  }, [children]);

  const handleExpand = (e) => {
    e.stopPropagation();
    if (hasChildren) {
      onExpand(id);
    }
  };

  const handleSelect = (e) => {
    e.stopPropagation();
    if ((type === "item" || type === "folder") && onSelect) {
      onSelect(node);
    }
  };

  const handleCheck = (e) => {
    e.stopPropagation();
    const updatedChecked = !isChecked;
    setIsChecked(updatedChecked);
    setIsIndeterminate(false);
    onCheck(id, updatedChecked);
  };

  const handleAddClick = (e) => {
    e.stopPropagation();
    if (onAddClick) {
      onAddClick(node);
    }
  };

  return (
    <div
      className={cn(
        "relative z-[1]",
        isRootNode && "pt-2 border-b border-default-200"
      )}
    >
      <div className="flex items-center gap-1.5 group">
        <div
          onClick={hasChildren ? handleExpand : handleSelect}
          className={cn(
            "flex justify-between items-center py-2 px-3 gap-3 w-full rounded cursor-pointer transition-all",
            shouldHighlightGroup && "bg-primary/10", // <-- Highlight group
            className
          )}
        >
          <div className="flex items-center gap-2">
            <span className="[&>svg]:w-5 [&>svg]:h-4">{icon}</span>
            <span
              className={cn("leading-none capitalize", font, {
                "text-primary": isSelected,
              })}
            >
              {label}
            </span>



            {
              node.badge > 0 && (
                <Badge
      variant="secondary"
      className="text-xs px-1.5 py-0.5 rounded-full"
    >
      {node.badge}
    </Badge>
              )}
   
          </div>

          <div className="flex items-center gap-2">
            {isRootNode && type === "folder" && (
              <button
                onClick={handleAddClick}
                className="p-1 rounded hover:bg-primary/30 transition-opacity opacity-0 group-hover:opacity-100"
                title="Add File"
              >
                <Plus className="w-4 h-4 text-muted-foreground" />
              </button>
            )}
            {hasChildren && (
              <span
                onClick={handleExpand}
                className={cn("transition-transform menu-arrow", {
                  "rotate-90": isExpanded,
                })}
              >
                {endContent}
              </span>
            )}
          </div>
        </div>
      </div>

      {hasChildren && isExpanded && (
        <div className="ml-5 border-l border-default-200 pl-4 mt-1">
          {children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              onCheck={onCheck}
              onExpand={onExpand}
              onSelect={onSelect}
              expandedKeys={expandedKeys}
              checkable={checkable}
              endContent={endContent}
              className={className}
              showLine={showLine}
              selectedKeys={selectedKeys}
              onAddClick={onAddClick}
            />
          ))}
        </div>
      )}
    </div>
  );
};





const Tree = ({
  data = [],
  onSelect,
  defaultExpandedKeys = [],
  defaultSelectedKeys = [],
  defaultCheckedKeys = [],
  onCheck,
  checkable = false,
  endContent = <ChevronRight />,
  className,
  showLine = false,
  setGroupId,
  setShowCreateProject,
  setGroupClicked
}) => {
  const [treeData, setTreeData] = useState(data);
  const [expandedKeys, setExpandedKeys] = useState(defaultExpandedKeys);
  const [selectedKeys, setSelectedKeys] = useState(defaultSelectedKeys);

  useEffect(() => {
    setTreeData(data);
  }, [data]);

  const handleCheck = (nodeId) => {
    const updatedData = toggleNodeChecked(treeData, nodeId);
    setTreeData(updatedData);
    if (onCheck) {
      onCheck(updatedData);
    }
  };

  const toggleNodeChecked = (nodes, nodeId) => {
    return nodes.map((node) => {
      if (node.id === nodeId) {
        const updatedNode = { ...node, checked: !node.checked };
        if (updatedNode.children) {
          updatedNode.children = toggleAllChildren(
            updatedNode.children,
            updatedNode.checked
          );
        }
        return updatedNode;
      } else if (node.children) {
        const updatedChildren = toggleNodeChecked(node.children, nodeId);
        const allChecked = updatedChildren.every((child) => child.checked);
        const someChecked = updatedChildren.some((child) => child.checked);

        return {
          ...node,
          children: updatedChildren,
          checked: allChecked ? true : someChecked ? null : false,
        };
      }
      return node;
    });
  };

  const toggleAllChildren = (children, checked) => {
    return children.map((child) => ({
      ...child,
      checked,
      children: child.children
        ? toggleAllChildren(child.children, checked)
        : null,
    }));
  };

  const handleExpand = (nodeId) => {
    setExpandedKeys((prevExpandedKeys) =>
      prevExpandedKeys.includes(nodeId)
        ? prevExpandedKeys.filter((key) => key !== nodeId)
        : [...prevExpandedKeys, nodeId]
    );
  };

  const handleSelect = (selectedNode) => {
    setSelectedKeys([selectedNode.id]);
    if (onSelect) {
      onSelect(selectedNode);
    }
  };

  return (
    <div>
      {treeData.map((node) => (
     <TreeNode
     key={node.id}
     node={node}
     onCheck={handleCheck}
     onExpand={handleExpand}
     expandedKeys={expandedKeys}
     onSelect={handleSelect}
     checkable={checkable}
     endContent={endContent}
     className={className}
     showLine={showLine}
     selectedKeys={selectedKeys}
     isRootNode={true} // This adds group divider
     onAddClick={(folderNode) => {
    
 
      setShowCreateProject(true);
      setGroupClicked(folderNode)
      setGroupId(folderNode.id)

    }}
   />
      ))}
    </div>
  );
};

export { Tree };