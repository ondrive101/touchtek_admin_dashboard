import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { ChevronRight, Check, Minus, Circle, Plus } from "lucide-react";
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

  // Recursively check if any child is selected
  const hasSelectedDescendant = (node) => {
    if (!node.children) return false;
    return node.children.some(
      (child) =>
        selectedKeys?.includes(child.id) || hasSelectedDescendant(child)
    );
  };

  const shouldHighlightGroup =
    isRootNode && (isSelected || hasSelectedDescendant(node));

  // ✅ ALL HANDLER FUNCTIONS PROPERLY DEFINED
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
        "relative",
        isRootNode && "pb-1 border-b border-gradient-to-r from-purple-200 via-pink-200 to-blue-200 dark:from-purple-800 dark:via-pink-800 dark:to-blue-800 last:border-b-0"
      )}
    >
      <div className="flex items-center group">
        <div
          onClick={hasChildren ? handleExpand : handleSelect}
          className={cn(
            "flex justify-between items-center py-1.5 px-3 gap-2 w-full rounded-xl cursor-pointer transition-all duration-300 ease-in-out",
            // Beautiful hover gradients with multiple colors
            "hover:bg-gradient-to-r hover:from-rose-50 hover:via-purple-50 hover:to-cyan-50",
            "dark:hover:from-rose-950/20 dark:hover:via-purple-950/20 dark:hover:to-cyan-950/20",
            "hover:shadow-lg hover:shadow-gradient-to-r hover:from-rose-200/30 hover:via-purple-200/30 hover:to-cyan-200/30",
            "dark:hover:shadow-rose-900/10 dark:hover:shadow-purple-900/10 dark:hover:shadow-cyan-900/10",
            "hover:border-l-4 hover:border-l-gradient-to-b hover:from-rose-400 hover:via-purple-400 hover:to-cyan-400 hover:pl-2",
            "hover:scale-[1.02] hover:-translate-y-0.5",
            // Selected state with vibrant rainbow gradients
            shouldHighlightGroup && [
              "bg-gradient-to-r from-emerald-100 via-teal-50 to-blue-100",
              "dark:from-emerald-950/30 dark:via-teal-950/30 dark:to-blue-950/30",
              "border-l-4 border-gradient-to-b from-emerald-400 via-teal-400 to-blue-400 pl-2",
              "shadow-lg shadow-gradient-to-r from-emerald-200/40 via-teal-200/40 to-blue-200/40",
              "dark:shadow-emerald-900/20 dark:shadow-teal-900/20 dark:shadow-blue-900/20"
            ],
            isSelected && [
              "bg-gradient-to-r from-violet-100 via-fuchsia-50 to-indigo-100",
              "dark:from-violet-950/40 dark:via-fuchsia-950/40 dark:to-indigo-950/40",
              "border-l-4 border-gradient-to-b from-violet-500 via-fuchsia-500 to-indigo-500 pl-2",
              "ring-2 ring-gradient-to-r from-violet-300 via-fuchsia-300 to-indigo-300",
              "dark:ring-violet-700 dark:ring-fuchsia-700 dark:ring-indigo-700",
              "shadow-xl shadow-gradient-to-r from-violet-200/50 via-fuchsia-200/50 to-indigo-200/50"
            ],
            className
          )}
        >
          <div className="flex items-center gap-2 min-w-0">
            {/* Icon with beautiful gradient color animation */}
            <span className="[&>svg]:w-4 [&>svg]:h-4 text-transparent bg-gradient-to-r from-gray-600 to-gray-400 bg-clip-text group-hover:from-rose-500 group-hover:via-purple-500 group-hover:to-cyan-500 dark:from-gray-400 dark:to-gray-200 dark:group-hover:from-rose-400 dark:group-hover:via-purple-400 dark:group-hover:to-cyan-400 transition-all duration-300 flex-shrink-0 filter group-hover:drop-shadow-sm">
              {icon}
            </span>
            
            {/* Label with gradient text */}
            <span
              className={cn(
                "text-sm font-semibold leading-none capitalize truncate transition-all duration-300",
                font,
                {
                  "text-transparent bg-gradient-to-r from-violet-700 via-fuchsia-600 to-indigo-700 bg-clip-text dark:from-violet-300 dark:via-fuchsia-300 dark:to-indigo-300": isSelected,
                  "group-hover:text-transparent group-hover:bg-gradient-to-r group-hover:from-rose-700 group-hover:via-purple-700 group-hover:to-cyan-700 group-hover:bg-clip-text dark:group-hover:from-rose-300 dark:group-hover:via-purple-300 dark:group-hover:to-cyan-300": !isSelected,
                }
              )}
            >
              {label}
            </span>

            {/* Stunning badge with animated gradients */}
            {node.badge > 0 && (
              <Badge
                className={cn(
                  "text-xs px-2 py-1 rounded-full ml-auto transition-all duration-300 font-semibold",
                  "bg-gradient-to-r from-orange-400 via-pink-400 to-red-400 text-white",
                  "dark:from-orange-300 dark:via-pink-300 dark:to-red-300 dark:text-gray-900",
                  "group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-pink-200/60",
                  "dark:group-hover:shadow-pink-900/30",
                  "hover:bg-gradient-to-r hover:from-orange-500 hover:via-pink-500 hover:to-red-500",
                  "border border-white/30 dark:border-gray-800/30",
                  "animate-pulse"
                )}
              >
                {node.badge}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            {/* Add button with rainbow gradient effects */}
            {isRootNode && type === "folder" && (
              <button
                onClick={handleAddClick}
                className={cn(
                  "p-1.5 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-100",
                  "bg-gradient-to-r from-green-100 via-emerald-100 to-teal-100",
                  "dark:from-green-900/40 dark:via-emerald-900/40 dark:to-teal-900/40",
                  "hover:from-green-200 hover:via-emerald-200 hover:to-teal-200",
                  "dark:hover:from-green-800/60 dark:hover:via-emerald-800/60 dark:hover:to-teal-800/60",
                  "text-transparent bg-gradient-to-r from-green-700 to-teal-700 bg-clip-text",
                  "dark:from-green-300 dark:to-teal-300",
                  "hover:scale-125 focus:scale-125",
                  "border-2 border-gradient-to-r from-green-300 via-emerald-300 to-teal-300",
                  "dark:border-green-700 dark:border-emerald-700 dark:border-teal-700",
                  "shadow-lg shadow-green-200/50 dark:shadow-green-900/30",
                  "hover:shadow-xl hover:shadow-green-300/60"
                )}
                title="Add File"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            )}
            
            {/* Expand arrow with rainbow animation */}
            {hasChildren && (
              <span
                onClick={handleExpand}
                className={cn(
                  "transition-all duration-500 ease-in-out cursor-pointer p-1 rounded-full",
                  "bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30",
                  "hover:from-blue-100 hover:to-indigo-100 dark:hover:from-blue-800/50 dark:hover:to-indigo-800/50",
                  "text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text",
                  "dark:from-blue-400 dark:to-indigo-400",
                  "hover:scale-110 shadow-sm hover:shadow-md hover:shadow-blue-200/50 dark:hover:shadow-blue-900/30",
                  {
                    "rotate-90 from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400 shadow-lg shadow-blue-300/60 dark:shadow-blue-800/40": isExpanded,
                  }
                )}
              >
                {endContent}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced nested children with beautiful border gradients */}
      {hasChildren && isExpanded && (
        <div className="ml-4 border-l-2 border-gradient-to-b from-rose-200 via-purple-200 via-cyan-200 to-blue-200 dark:from-rose-800 dark:via-purple-800 dark:via-cyan-800 dark:to-blue-800 pl-3 mt-1 relative before:absolute before:left-0 before:top-0 before:bottom-0 before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-purple-300 before:to-transparent dark:before:via-purple-700">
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
  endContent = <ChevronRight className="w-3.5 h-3.5" />,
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
    <div className="space-y-1 p-2 bg-gradient-to-br from-slate-50/50 via-white to-blue-50/30 dark:from-slate-900/50 dark:via-slate-800 dark:to-blue-900/20 rounded-2xl border border-gradient-to-r from-purple-200/30 via-pink-200/30 to-blue-200/30 dark:from-purple-800/30 dark:via-pink-800/30 dark:to-blue-800/30 shadow-xl shadow-gradient-to-br from-purple-100/20 via-pink-100/20 to-blue-100/20 dark:shadow-purple-900/10 dark:shadow-pink-900/10 dark:shadow-blue-900/10">
      {treeData.map((node, index) => (
        <div 
          key={node.id}
          className={cn(
            "relative overflow-hidden rounded-xl",
            "before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-white/10 before:to-transparent before:translate-x-[-100%] before:transition-transform before:duration-700 hover:before:translate-x-[100%]"
          )}
        >
          <TreeNode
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
            isRootNode={true}
            onAddClick={(folderNode) => {
              setShowCreateProject(true);
              setGroupClicked(folderNode);
              setGroupId(folderNode.id);
            }}
          />
        </div>
      ))}
    </div>
  );
};

export { Tree };
